import { defineEventHandler, readBody } from 'h3'
import prisma from '../lib/prisma'
import { getBookingLogService } from '../lib/blockchain'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { rentalId, bikeId } = body

  if (!rentalId || !bikeId) {
      throw createError({ statusCode: 400, statusMessage: 'Missing IDs' })
  }

  await prisma.rental.update({
    where: { id: rentalId },
    data: { status: 'COMPLETED' }
  })

  await prisma.bike.update({
    where: { id: bikeId },
    data: { status: 'AVAILABLE' }
  })

  // 🔗 Blockchain: Log motor return dengan hash chain
  const logService = getBookingLogService()
  try {
    const logResult = await logService.logStatusChange(rentalId, 'RETURNED')
    
    if (logResult) {
      console.log(`[Blockchain] Return logged: ${logResult.hash.slice(0, 16)}...`)
    }
    
    // Log COMPLETED setelah RETURNED
    await logService.logStatusChange(rentalId, 'COMPLETED')
    
    return { 
      success: true,
      blockchain: logResult ? {
        hash: logResult.hash,
        action: 'RETURNED'
      } : null
    }
  } catch (error) {
    console.error('[Blockchain] Failed to log return:', error)
    // Non-blocking
    return { success: true }
  }
})
