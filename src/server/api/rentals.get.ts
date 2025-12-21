import { defineEventHandler } from 'h3'
import prisma from '../lib/prisma'

export default defineEventHandler(async () => {
  return await prisma.rental.findMany({
    where: { status: 'ACTIVE' },
    include: { bike: true },
    orderBy: { startDate: 'desc' }
  })
})
