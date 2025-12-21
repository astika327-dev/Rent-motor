import { defineEventHandler, readBody } from 'h3'
import prisma from '../lib/prisma'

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

  return { success: true }
})
