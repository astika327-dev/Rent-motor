/**
 * API: Get Booking Audit Trail
 * Endpoint untuk melihat audit log dari sebuah booking
 * 
 * GET /api/booking-logs?bookingRef=BK-20260110-AB12C
 * atau
 * GET /api/booking-logs?rentalId=xxx
 */

import { defineEventHandler, getQuery } from 'h3'
import { getBookingLogService } from '../lib/blockchain'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { bookingRef, rentalId } = query as { bookingRef?: string; rentalId?: string }

  if (!bookingRef && !rentalId) {
    throw createError({ 
      statusCode: 400, 
      statusMessage: 'Either bookingRef or rentalId is required' 
    })
  }

  const logService = getBookingLogService()

  try {
    if (bookingRef) {
      const logs = await logService.getLogsByBookingRef(bookingRef as string)
      return { success: true, logs }
    } else {
      const logs = await logService.getLogsForRental(rentalId as string)
      return { success: true, logs }
    }
  } catch (error) {
    console.error('[API] Failed to get booking logs:', error)
    throw createError({ 
      statusCode: 500, 
      statusMessage: 'Failed to retrieve booking logs' 
    })
  }
})
