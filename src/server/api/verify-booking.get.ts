/**
 * API: Verify Booking Integrity
 * Endpoint untuk memverifikasi integritas data booking
 * Cek hash chain dan blockchain anchor
 * 
 * GET /api/verify-booking?bookingRef=BK-20260110-AB12C
 */

import { defineEventHandler, getQuery } from 'h3'
import prisma from '../lib/prisma'
import { getBookingLogService } from '../lib/blockchain'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const { bookingRef } = query as { bookingRef?: string }

  if (!bookingRef) {
    throw createError({ 
      statusCode: 400, 
      statusMessage: 'bookingRef is required' 
    })
  }

  const logService = getBookingLogService()

  try {
    // Get rental by bookingRef
    const rental = await prisma.rental.findFirst({
      where: { bookingRef: bookingRef as string },
      include: { bike: true }
    })

    if (!rental) {
      throw createError({ 
        statusCode: 404, 
        statusMessage: 'Booking not found' 
      })
    }

    // Verify integrity
    const verificationResult = await logService.verifyIntegrity(rental.id)

    // Generate audit report
    const auditReport = await logService.generateAuditReport(bookingRef as string)

    return {
      success: true,
      bookingRef,
      rental: {
        id: rental.id,
        status: rental.status,
        bikeModel: rental.bike.model,
        startDate: rental.startDate,
        endDate: rental.endDate,
        totalCost: rental.totalCost
      },
      verification: {
        hashChainValid: verificationResult.valid,
        blockchainVerified: verificationResult.blockchainVerified,
        logCount: verificationResult.logs.length,
        brokenAtIndex: verificationResult.brokenAtIndex
      },
      audit: auditReport ? {
        timeline: auditReport.timeline,
        integrityStatus: auditReport.integrityStatus
      } : null
    }
  } catch (error) {
    console.error('[API] Failed to verify booking:', error)
    
    if ((error as { statusCode?: number })?.statusCode) {
      throw error
    }
    
    throw createError({ 
      statusCode: 500, 
      statusMessage: 'Failed to verify booking integrity' 
    })
  }
})
