import { defineEventHandler, readMultipartFormData } from 'h3'
import prisma from '../lib/prisma'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { getBookingLogService } from '../lib/blockchain'

export default defineEventHandler(async (event) => {
  const body = await readMultipartFormData(event)
  if (!body) {
    throw createError({ statusCode: 400, statusMessage: 'No form data' })
  }

  const getField = (name: string) => body.find(x => x.name === name)?.data.toString()

  const bikeId = getField('bikeId')
  const userName = getField('userName')
  const userContact = getField('userContact')
  const startDateStr = getField('startDate')
  const endDateStr = getField('endDate')
  const totalCostStr = getField('totalCost')
  const documentPart = body.find(x => x.name === 'document')

  if (!bikeId || !userName || !userContact || !startDateStr || !endDateStr || !totalCostStr) {
     throw createError({ statusCode: 400, statusMessage: 'Missing fields' })
  }

  const startDate = new Date(startDateStr)
  const endDate = new Date(endDateStr)
  const totalCost = Number(totalCostStr)

  let documentUrl = ''

  if (documentPart && documentPart.filename && documentPart.data.length > 0) {
     // Handle file upload
     // Warning: This only works on persistent file systems.
     // For Vercel, this will fail to persist.
     // But following user instruction to just migrate stack.
     const fileName = `${Date.now()}-${documentPart.filename}`
     const path = join(process.cwd(), 'public', 'uploads', fileName)

     try {
         // Create directory if not exists?
         // Nuxt public dir is usually just served.
         await writeFile(path, documentPart.data)
         documentUrl = `/uploads/${fileName}`
     } catch (e) {
         console.error('Upload failed', e)
     }
  }

  const rental = await prisma.rental.create({
    data: {
      bikeId,
      userName,
      userContact,
      startDate,
      endDate,
      totalCost,
      status: 'ACTIVE',
      documentUrl
    }
  })

  await prisma.bike.update({
    where: { id: bikeId },
    data: { status: 'RENTED' }
  })

  // 🔗 Blockchain: Log booking creation dengan hash chain
  const logService = getBookingLogService()
  try {
    const logResult = await logService.logBookingCreated({
      id: rental.id,
      bikeId: rental.bikeId,
      startDate: rental.startDate,
      endDate: rental.endDate,
      totalCost: rental.totalCost
    })
    
    console.log(`[Blockchain] Booking logged: ${logResult.bookingRef} - Hash: ${logResult.hash.slice(0, 16)}...`)
    
    return { 
      success: true, 
      rental: {
        ...rental,
        bookingRef: logResult.bookingRef
      },
      blockchain: {
        bookingRef: logResult.bookingRef,
        hash: logResult.hash
      }
    }
  } catch (error) {
    console.error('[Blockchain] Failed to log booking:', error)
    // Non-blocking: rental tetap berhasil meskipun blockchain log gagal
    return { success: true, rental }
  }
})
