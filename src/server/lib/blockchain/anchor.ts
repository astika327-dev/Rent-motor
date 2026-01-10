/**
 * Blockchain Anchor Service
 * Service untuk interaksi dengan smart contract BookingAnchor
 * 
 * Menggunakan ethers.js untuk komunikasi dengan blockchain
 * Support: Ethereum, Polygon, Arbitrum, atau EVM-compatible chain lainnya
 */

import type { BlockchainConfig, AnchorResult, BookingAction } from './types'

// ABI untuk BookingAnchor contract (hanya function yang dipakai)
const BOOKING_ANCHOR_ABI = [
  "function anchorBooking(string bookingRef, bytes32 hash, string action) external",
  "function batchAnchorBookings(string[] bookingRefs, bytes32[] hashes, string[] actions) external",
  "function verifyLatestHash(string bookingRef, bytes32 hash) external view returns (bool)",
  "function getBookingHistory(string bookingRef) external view returns (tuple(bytes32 hash, uint256 timestamp, string action)[])",
  "function bookingHashes(string) external view returns (bytes32)",
  "function anchorCount(string) external view returns (uint256)",
  "event BookingAnchored(string indexed bookingRef, bytes32 hash, string action, uint256 timestamp, uint256 anchorIndex)"
]

// Lazy import ethers untuk menghindari SSR issues
let ethersModule: typeof import('ethers') | null = null

async function getEthers() {
  if (!ethersModule) {
    ethersModule = await import('ethers')
  }
  return ethersModule
}

export class BlockchainAnchorService {
  private config: BlockchainConfig
  private isConfigured: boolean = false

  constructor(config?: Partial<BlockchainConfig>) {
    // Default config menggunakan Polygon Mumbai testnet
    // Untuk production, gunakan Polygon mainnet atau chain lain yang lebih murah
    this.config = {
      rpcUrl: config?.rpcUrl || process.env.BLOCKCHAIN_RPC_URL || 'https://rpc-amoy.polygon.technology',
      contractAddress: config?.contractAddress || process.env.BLOCKCHAIN_CONTRACT_ADDRESS || '',
      privateKey: config?.privateKey || process.env.BLOCKCHAIN_PRIVATE_KEY || '',
      chainId: config?.chainId || Number(process.env.BLOCKCHAIN_CHAIN_ID) || 80002 // Polygon Amoy testnet
    }
    
    this.isConfigured = !!(this.config.contractAddress && this.config.privateKey)
  }

  /**
   * Check apakah blockchain anchoring sudah dikonfigurasi
   */
  isEnabled(): boolean {
    return this.isConfigured
  }

  /**
   * Get provider dan signer
   */
  private async getSignerAndContract() {
    if (!this.isConfigured) {
      throw new Error('Blockchain not configured. Please set BLOCKCHAIN_CONTRACT_ADDRESS and BLOCKCHAIN_PRIVATE_KEY')
    }

    const ethers = await getEthers()
    const provider = new ethers.JsonRpcProvider(this.config.rpcUrl)
    const signer = new ethers.Wallet(this.config.privateKey, provider)
    const contract = new ethers.Contract(this.config.contractAddress, BOOKING_ANCHOR_ABI, signer)
    
    return { provider, signer, contract, ethers }
  }

  /**
   * Anchor single booking hash ke blockchain
   */
  async anchorBooking(
    bookingRef: string,
    hash: string,
    action: BookingAction
  ): Promise<AnchorResult> {
    if (!this.isConfigured) {
      console.warn('[Blockchain] Not configured, skipping anchor')
      return { success: false, error: 'Blockchain not configured' }
    }

    try {
      const { contract, ethers } = await this.getSignerAndContract()
      
      // Convert hex string ke bytes32
      const hashBytes32 = ethers.zeroPadValue(`0x${hash.slice(0, 64)}`, 32)
      
      // Kirim transaksi
      const tx = await contract.anchorBooking(bookingRef, hashBytes32, action)
      const receipt = await tx.wait()
      
      console.log(`[Blockchain] Anchored ${bookingRef} - tx: ${receipt.hash}`)
      
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber
      }
    } catch (error) {
      console.error('[Blockchain] Anchor failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Batch anchor multiple bookings (lebih hemat gas)
   */
  async batchAnchorBookings(
    anchors: Array<{ bookingRef: string; hash: string; action: BookingAction }>
  ): Promise<AnchorResult> {
    if (!this.isConfigured) {
      console.warn('[Blockchain] Not configured, skipping batch anchor')
      return { success: false, error: 'Blockchain not configured' }
    }

    if (anchors.length === 0) {
      return { success: true }
    }

    try {
      const { contract, ethers } = await this.getSignerAndContract()
      
      const bookingRefs = anchors.map(a => a.bookingRef)
      const hashes = anchors.map(a => ethers.zeroPadValue(`0x${a.hash.slice(0, 64)}`, 32))
      const actions = anchors.map(a => a.action)
      
      const tx = await contract.batchAnchorBookings(bookingRefs, hashes, actions)
      const receipt = await tx.wait()
      
      console.log(`[Blockchain] Batch anchored ${anchors.length} bookings - tx: ${receipt.hash}`)
      
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber
      }
    } catch (error) {
      console.error('[Blockchain] Batch anchor failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Verify hash dengan yang ada di blockchain
   */
  async verifyHash(bookingRef: string, hash: string): Promise<boolean> {
    if (!this.isConfigured) {
      return false
    }

    try {
      const { contract, ethers } = await this.getSignerAndContract()
      const hashBytes32 = ethers.zeroPadValue(`0x${hash.slice(0, 64)}`, 32)
      
      return await contract.verifyLatestHash(bookingRef, hashBytes32)
    } catch (error) {
      console.error('[Blockchain] Verify failed:', error)
      return false
    }
  }

  /**
   * Get anchor history dari blockchain
   */
  async getBookingHistory(bookingRef: string): Promise<Array<{
    hash: string
    timestamp: number
    action: string
  }>> {
    if (!this.isConfigured) {
      return []
    }

    try {
      const { contract } = await this.getSignerAndContract()
      const history = await contract.getBookingHistory(bookingRef)
      
      return history.map((anchor: { hash: string; timestamp: bigint; action: string }) => ({
        hash: anchor.hash,
        timestamp: Number(anchor.timestamp),
        action: anchor.action
      }))
    } catch (error) {
      console.error('[Blockchain] Get history failed:', error)
      return []
    }
  }

  /**
   * Get anchor count untuk booking
   */
  async getAnchorCount(bookingRef: string): Promise<number> {
    if (!this.isConfigured) {
      return 0
    }

    try {
      const { contract } = await this.getSignerAndContract()
      const count = await contract.anchorCount(bookingRef)
      return Number(count)
    } catch (error) {
      console.error('[Blockchain] Get count failed:', error)
      return 0
    }
  }
}

// Singleton instance
let anchorService: BlockchainAnchorService | null = null

export function getAnchorService(): BlockchainAnchorService {
  if (!anchorService) {
    anchorService = new BlockchainAnchorService()
  }
  return anchorService
}
