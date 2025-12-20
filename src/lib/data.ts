import prisma from './prisma'

export async function getAvailableBikes() {
  return await prisma.bike.findMany({
    where: { status: 'AVAILABLE' },
    select: {
      id: true,
      model: true,
      pricePerDay: true,
      imageUrl: true,
    }
  })
}

export async function getActiveRentals() {
  return await prisma.rental.findMany({
    where: { status: 'ACTIVE' },
    include: { bike: true },
    orderBy: { endDate: 'asc' }
  })
}
