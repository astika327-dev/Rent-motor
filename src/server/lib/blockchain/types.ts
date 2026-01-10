/**
 * Blockchain Types for Booking Anchor System
 * Tamper-evident booking & status log implementation
 */

// Status yang bisa di-track dalam sistem
export type BookingAction = 
  | 'CREATED'      // Booking baru dibuat
  | 'CONFIRMED'    // Pembayaran dikonfirmasi
  | 'PICKED_UP'    // Motor sudah diambil oleh penyewa
  | 'RETURNED'     // Motor sudah dikembalikan
  | 'COMPLETED'    // Transaksi selesai
  | 'CANCELLED'    // Booking dibatalkan
  | 'MODIFIED'     // Ada perubahan data booking

// Data yang di-hash (tidak termasuk PII)
export interface BookingHashData {
  bookingRef: string        // Reference unik booking
  action: BookingAction     // Aksi yang dilakukan
  timestamp: number         // Unix timestamp
  previousHash: string      // Hash sebelumnya (untuk chaining)
  bikeId: string           // ID motor
  startDate: string        // Tanggal mulai (ISO string)
  endDate: string          // Tanggal akhir (ISO string)
  totalCost: number        // Total biaya
}

// Record yang disimpan di database (off-chain)
export interface BookingLogRecord {
  id: string
  rentalId: string
  action: BookingAction
  previousHash: string
  currentHash: string
  dataSnapshot: string      // JSON string of BookingHashData
  timestamp: Date
  txHash: string | null     // Blockchain transaction hash (null if pending)
  blockNumber: number | null
  anchoredAt: Date | null   // Waktu di-anchor ke blockchain
}

// Response dari blockchain anchoring
export interface AnchorResult {
  success: boolean
  txHash?: string
  blockNumber?: number
  error?: string
}

// Config untuk blockchain
export interface BlockchainConfig {
  rpcUrl: string
  contractAddress: string
  privateKey: string
  chainId: number
}
