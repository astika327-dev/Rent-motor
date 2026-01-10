/**
 * API: Update Booking Status
 * Endpoint untuk mengubah status booking (dengan blockchain logging)
 * 
 * POST /api/booking-status
 * Body: { rentalId: string, action: BookingAction }
 * 
 * Actions: CONFIRMED, PICKED_UP, RETURNED, COMPLETED, CANCELLED
 */

import { defineEventHandler, readBody } from 'h3'
import prisma from '../lib/prisma'
import { getBookingLogService, type BookingAction } from '../lib/blockchain'

const VALID_ACTIONS: BookingAction[] = [
  'CONFIRMED', 'PICKED_UP', 'RETURNED', 'COMPLETED', 'CANCELLED', 'MODIFIED'
]

// Mapping action ke rental status
const ACTION_TO_STATUS: Record<string, string> = {
  'CONFIRMED': 'CONFIRMED',
  'PICKED_UP': 'ACTIVE',
  'RETURNED': 'RETURNED',
  'COMPLETED': 'COMPLETED',
  'CANCELLED': 'CANCELLED'
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { rentalId, action, notes } = body as { 
    rentalId: string; 
    action: BookingAction;
    notes?: string;
  }

  if (!rentalId || !action) {
    throw createError({ 
      statusCode: 400, 
      statusMessage: 'rentalId and action are required' 
    })
  }

  if (!VALID_ACTIONS.includes(action)) {
    throw createError({ 
      statusCode: 400, 
      statusMessage: `Invalid action. Must be one of: ${VALID_ACTIONS.join(', ')}` 
    })
  }

  try {
    // Get rental
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId }
    })

    if (!rental) {
      throw createError({ 
        statusCode: 404, 
        statusMessage: 'Rental not found' 
      })
    }

    // Update rental status jika ada mapping
    const newStatus = ACTION_TO_STATUS[action]
    if (newStatus) {
      await prisma.rental.update({
        where: { id: rentalId },
        data: { status: newStatus }
      })

      // Jika RETURNED atau COMPLETED, update bike status
      if (action === 'RETURNED' || action === 'COMPLETED') {
        await prisma.bike.update({
          where: { id: rental.bikeId },
          data: { status: 'AVAILABLE' }
        })
      }
    }

    // Log ke blockchain
    const logService = getBookingLogService()
    const logResult = await logService.logStatusChange(rentalId, action, notes ? { notes } : undefined)

    if (logResult) {
      console.log(`[API] Status updated: ${rentalId} -> ${action}, Hash: ${logResult.hash.slice(0, 16)}...`)
    }

    return {
      success: true,
      rentalId,
      action,
      newStatus: newStatus || rental.status,
      blockchain: logResult ? {
        hash: logResult.hash
      } : null
    }
  } catch (error) {
    console.error('[API] Failed to update booking status:', error)
    
    if ((error as { statusCode?: number })?.statusCode) {
      throw error
    }
    
    throw createError({ 
      statusCode: 500, 
      statusMessage: 'Failed to update booking status' 
    })
  }
})
