/**
 * Booking Log Service
 * Service untuk mencatat dan memverifikasi booking logs dengan integritas hash chain
 * 
 * Setiap perubahan status booking akan:
 * 1. Di-hash dengan SHA-256
 * 2. Disimpan di database (off-chain) dengan referensi ke hash sebelumnya
 * 3. Di-anchor ke blockchain (on-chain) untuk bukti integritas
 */

import prisma from '../prisma'
import { generateBookingHash, generateBookingRef, getGenesisHash, verifyHashChain } from './hash'
import { getAnchorService } from './anchor'
import type { BookingAction, BookingHashData, BookingLogRecord } from './types'

export class BookingLogService {
  private anchorService = getAnchorService()

  /**
   * Create initial booking log saat booking dibuat
   * Ini akan menjadi genesis log untuk booking tersebut
   */
  async logBookingCreated(rental: {
    id: string
    bikeId: string
    startDate: Date
    endDate: Date
    totalCost: number
  }): Promise<{ bookingRef: string; hash: string; log: unknown }> {
    const bookingRef = generateBookingRef()
    const timestamp = Date.now()
    const previousHash = getGenesisHash()

    const hashData: BookingHashData = {
      bookingRef,
      action: 'CREATED',
      timestamp,
      previousHash,
      bikeId: rental.bikeId,
      startDate: rental.startDate.toISOString(),
      endDate: rental.endDate.toISOString(),
      totalCost: rental.totalCost
    }

    const currentHash = generateBookingHash(hashData)

    // Simpan ke database
    const log = await prisma.bookingLog.create({
      data: {
        rentalId: rental.id,
        bookingRef,
        action: 'CREATED',
        previousHash,
        currentHash,
        dataSnapshot: JSON.stringify(hashData),
        timestamp: new Date(timestamp)
      }
    })

    // Update rental dengan bookingRef
    await prisma.rental.update({
      where: { id: rental.id },
      data: { bookingRef }
    })

    // Anchor ke blockchain (async, tidak blocking)
    this.anchorToBlockchain(bookingRef, currentHash, 'CREATED')

    return { bookingRef, hash: currentHash, log }
  }

  /**
   * Log perubahan status booking
   */
  async logStatusChange(
    rentalId: string,
    action: BookingAction,
    additionalData?: Record<string, unknown>
  ): Promise<{ hash: string; log: unknown } | null> {
    // Get rental dengan bookingRef
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: { bike: true }
    })

    if (!rental || !rental.bookingRef) {
      console.warn(`[BookingLog] Rental ${rentalId} not found or no bookingRef`)
      return null
    }

    // Get hash terakhir untuk chaining
    const lastLog = await prisma.bookingLog.findFirst({
      where: { rentalId },
      orderBy: { timestamp: 'desc' }
    })

    const previousHash = lastLog?.currentHash || getGenesisHash()
    const timestamp = Date.now()

    const hashData: BookingHashData = {
      bookingRef: rental.bookingRef,
      action,
      timestamp,
      previousHash,
      bikeId: rental.bikeId,
      startDate: rental.startDate.toISOString(),
      endDate: rental.endDate.toISOString(),
      totalCost: rental.totalCost,
      ...additionalData
    }

    const currentHash = generateBookingHash(hashData)

    // Simpan ke database
    const log = await prisma.bookingLog.create({
      data: {
        rentalId,
        bookingRef: rental.bookingRef,
        action,
        previousHash,
        currentHash,
        dataSnapshot: JSON.stringify(hashData),
        timestamp: new Date(timestamp)
      }
    })

    // Anchor ke blockchain
    this.anchorToBlockchain(rental.bookingRef, currentHash, action)

    return { hash: currentHash, log }
  }

  /**
   * Anchor hash ke blockchain (fire and forget, update DB saat selesai)
   */
  private async anchorToBlockchain(
    bookingRef: string,
    hash: string,
    action: BookingAction
  ): Promise<void> {
    if (!this.anchorService.isEnabled()) {
      console.log(`[BookingLog] Blockchain not enabled, skipping anchor for ${bookingRef}`)
      return
    }

    try {
      const result = await this.anchorService.anchorBooking(bookingRef, hash, action)
      
      if (result.success && result.txHash) {
        // Update log dengan tx info
        await prisma.bookingLog.updateMany({
          where: { 
            bookingRef, 
            currentHash: hash 
          },
          data: {
            txHash: result.txHash,
            blockNumber: result.blockNumber,
            anchoredAt: new Date()
          }
        })
        
        console.log(`[BookingLog] Anchored ${bookingRef} to blockchain: ${result.txHash}`)
      }
    } catch (error) {
      console.error(`[BookingLog] Failed to anchor ${bookingRef}:`, error)
      // Non-blocking, log tetap tersimpan di DB
    }
  }

  /**
   * Get semua logs untuk sebuah rental
   */
  async getLogsForRental(rentalId: string): Promise<unknown[]> {
    return prisma.bookingLog.findMany({
      where: { rentalId },
      orderBy: { timestamp: 'asc' }
    })
  }

  /**
   * Get logs by bookingRef (untuk verifikasi publik)
   */
  async getLogsByBookingRef(bookingRef: string): Promise<unknown[]> {
    return prisma.bookingLog.findMany({
      where: { bookingRef },
      orderBy: { timestamp: 'asc' }
    })
  }

  /**
   * Verify integrity dari booking logs
   * Cek apakah hash chain valid (tidak ada tampering)
   */
  async verifyIntegrity(rentalId: string): Promise<{
    valid: boolean
    logs: unknown[]
    brokenAtIndex?: number
    blockchainVerified: boolean
  }> {
    const logs = await prisma.bookingLog.findMany({
      where: { rentalId },
      orderBy: { timestamp: 'asc' }
    })

    if (logs.length === 0) {
      return { valid: true, logs: [], blockchainVerified: false }
    }

    // Verify hash chain
    const chainResult = verifyHashChain(
      logs.map(l => ({ currentHash: l.currentHash, previousHash: l.previousHash }))
    )

    // Verify setiap hash dengan data asli
    for (let i = 0; i < logs.length; i++) {
      const log = logs[i]
      try {
        const dataSnapshot = JSON.parse(log.dataSnapshot) as BookingHashData
        const recalculatedHash = generateBookingHash(dataSnapshot)
        
        if (recalculatedHash !== log.currentHash) {
          return { 
            valid: false, 
            logs, 
            brokenAtIndex: i,
            blockchainVerified: false 
          }
        }
      } catch {
        return { 
          valid: false, 
          logs, 
          brokenAtIndex: i,
          blockchainVerified: false 
        }
      }
    }

    // Verify dengan blockchain (jika ada anchor)
    let blockchainVerified = false
    const lastLog = logs[logs.length - 1]
    
    if (lastLog.txHash && this.anchorService.isEnabled()) {
      blockchainVerified = await this.anchorService.verifyHash(
        lastLog.bookingRef,
        lastLog.currentHash
      )
    }

    return { 
      valid: chainResult.valid, 
      logs, 
      brokenAtIndex: chainResult.brokenAtIndex,
      blockchainVerified 
    }
  }

  /**
   * Generate audit report untuk booking
   */
  async generateAuditReport(bookingRef: string): Promise<{
    bookingRef: string
    rental: unknown
    logs: unknown[]
    integrityStatus: {
      hashChainValid: boolean
      blockchainAnchored: boolean
      lastAnchorTx: string | null
      lastAnchorBlock: number | null
    }
    timeline: Array<{
      action: BookingAction
      timestamp: Date
      hash: string
      anchored: boolean
    }>
  } | null> {
    const logs = await prisma.bookingLog.findMany({
      where: { bookingRef },
      orderBy: { timestamp: 'asc' }
    })

    if (logs.length === 0) return null

    const rental = await prisma.rental.findFirst({
      where: { bookingRef },
      include: { bike: true }
    })

    // Verify chain
    const chainValid = verifyHashChain(
      logs.map(l => ({ currentHash: l.currentHash, previousHash: l.previousHash }))
    ).valid

    const lastAnchored = logs.filter(l => l.txHash).pop()

    return {
      bookingRef,
      rental,
      logs,
      integrityStatus: {
        hashChainValid: chainValid,
        blockchainAnchored: logs.some(l => l.txHash !== null),
        lastAnchorTx: lastAnchored?.txHash || null,
        lastAnchorBlock: lastAnchored?.blockNumber || null
      },
      timeline: logs.map(l => ({
        action: l.action as BookingAction,
        timestamp: l.timestamp,
        hash: l.currentHash,
        anchored: l.txHash !== null
      }))
    }
  }
}

// Singleton instance
let logService: BookingLogService | null = null

export function getBookingLogService(): BookingLogService {
  if (!logService) {
    logService = new BookingLogService()
  }
  return logService
}
