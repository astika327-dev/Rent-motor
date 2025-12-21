import { defineEventHandler } from 'h3'
import prisma from '../lib/prisma'

export default defineEventHandler(async () => {
  // Return ALL bikes (including rented ones) with active rental info
  const bikes = await prisma.bike.findMany({
    include: {
      rentals: {
        where: { status: 'ACTIVE' },
        orderBy: { endDate: 'desc' },
        take: 1
      }
    }
  })

  // Transform to include availability info
  return bikes.map((bike: typeof bikes[number]) => ({
    ...bike,
    isAvailable: bike.status === 'AVAILABLE',
    availableDate: bike.rentals?.[0]?.endDate || null,
    rentals: undefined // Remove rentals array from response
  }))
})
