import { defineEventHandler, getQuery } from 'h3'
import prisma from '../lib/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const contact = query.contact as string

  if (!contact) {
    return []
  }

  const rentals = await prisma.rental.findMany({
    where: {
      userContact: {
        contains: contact.replace(/\s/g, '')
      }
    },
    include: {
      bike: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  return rentals
})
