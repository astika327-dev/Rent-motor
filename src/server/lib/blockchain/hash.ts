/**
 * Hashing utilities for tamper-evident booking log
 * Uses SHA-256 for cryptographic integrity
 */

import { createHash } from 'crypto'
import type { BookingHashData } from './types'

/**
 * Generate SHA-256 hash dari booking data
 * Hash ini yang akan di-anchor ke blockchain
 */
export function generateBookingHash(data: BookingHashData): string {
  // Serialize data dengan urutan key yang konsisten
  const serialized = JSON.stringify({
    bookingRef: data.bookingRef,
    action: data.action,
    timestamp: data.timestamp,
    previousHash: data.previousHash,
    bikeId: data.bikeId,
    startDate: data.startDate,
    endDate: data.endDate,
    totalCost: data.totalCost
  })
  
  return createHash('sha256').update(serialized).digest('hex')
}

/**
 * Generate booking reference yang unik
 * Format: BK-YYYYMMDD-XXXXX (random 5 chars)
 */
export function generateBookingRef(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.random().toString(36).substring(2, 7).toUpperCase()
  return `BK-${dateStr}-${random}`
}

/**
 * Verify hash dari booking data
 * Untuk audit dan validasi integritas
 */
export function verifyBookingHash(data: BookingHashData, expectedHash: string): boolean {
  const calculatedHash = generateBookingHash(data)
  return calculatedHash === expectedHash
}

/**
 * Create hash chain - verifikasi bahwa log tidak di-tamper
 */
export function verifyHashChain(logs: { currentHash: string; previousHash: string }[]): {
  valid: boolean
  brokenAtIndex?: number
} {
  if (logs.length === 0) return { valid: true }
  
  // First log should have empty previousHash or "GENESIS"
  if (logs[0].previousHash !== '' && logs[0].previousHash !== 'GENESIS') {
    return { valid: false, brokenAtIndex: 0 }
  }
  
  // Check chain continuity
  for (let i = 1; i < logs.length; i++) {
    if (logs[i].previousHash !== logs[i - 1].currentHash) {
      return { valid: false, brokenAtIndex: i }
    }
  }
  
  return { valid: true }
}

/**
 * Generate genesis hash untuk booking baru
 */
export function getGenesisHash(): string {
  return 'GENESIS'
}
