<template>
  <div class="audit-page">
    <header class="page-header">
      <h1>🔗 Blockchain Audit Trail</h1>
      <p class="subtitle">Verifikasi integritas booking dengan hash chain & blockchain anchoring</p>
    </header>

    <!-- Search Section -->
    <Card class="search-section">
      <h2>🔍 Cari Booking</h2>
      <div class="search-form">
        <Input
          v-model="searchRef"
          label="Booking Reference"
          placeholder="Contoh: BK-20260110-AB12C"
        />
        <Button @click="searchBooking" :disabled="!searchRef || isLoading">
          {{ isLoading ? 'Mencari...' : 'Verifikasi' }}
        </Button>
      </div>
    </Card>

    <!-- Results Section -->
    <div v-if="verificationResult" class="results-section">
      <!-- Verification Status -->
      <Card class="status-card" :class="{ 'valid': verificationResult.verification?.hashChainValid, 'invalid': !verificationResult.verification?.hashChainValid }">
        <div class="status-header">
          <span class="status-icon">{{ verificationResult.verification?.hashChainValid ? '✅' : '❌' }}</span>
          <div>
            <h3>Status Integritas</h3>
            <p>{{ verificationResult.verification?.hashChainValid ? 'Hash Chain Valid - Data tidak di-tamper' : 'PERINGATAN: Hash chain rusak!' }}</p>
          </div>
        </div>
        <div class="status-details">
          <div class="detail-item">
            <span class="label">Blockchain Verified</span>
            <span class="value" :class="{ 'verified': verificationResult.verification?.blockchainVerified }">
              {{ verificationResult.verification?.blockchainVerified ? '🔐 On-Chain' : '📝 Off-Chain Only' }}
            </span>
          </div>
          <div class="detail-item">
            <span class="label">Total Log Entries</span>
            <span class="value">{{ verificationResult.verification?.logCount || 0 }}</span>
          </div>
        </div>
      </Card>

      <!-- Booking Info -->
      <Card class="booking-info">
        <h3>📋 Informasi Booking</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">Booking Ref</span>
            <span class="value code">{{ verificationResult.bookingRef }}</span>
          </div>
          <div class="info-item">
            <span class="label">Status</span>
            <span class="value status-badge" :class="verificationResult.rental?.status?.toLowerCase()">
              {{ verificationResult.rental?.status }}
            </span>
          </div>
          <div class="info-item">
            <span class="label">Motor</span>
            <span class="value">{{ verificationResult.rental?.bikeModel }}</span>
          </div>
          <div class="info-item">
            <span class="label">Periode</span>
            <span class="value">
              {{ formatDate(verificationResult.rental?.startDate) }} - {{ formatDate(verificationResult.rental?.endDate) }}
            </span>
          </div>
          <div class="info-item">
            <span class="label">Total</span>
            <span class="value">IDR {{ formatCurrency(verificationResult.rental?.totalCost) }}</span>
          </div>
        </div>
      </Card>

      <!-- Timeline -->
      <Card class="timeline-card">
        <h3>⏱️ Audit Timeline</h3>
        <div class="timeline">
          <div 
            v-for="(log, index) in verificationResult.audit?.timeline" 
            :key="index"
            class="timeline-item"
          >
            <div class="timeline-dot" :class="{ 'anchored': log.anchored }">
              {{ getActionIcon(log.action) }}
            </div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="action">{{ log.action }}</span>
                <span class="time">{{ formatDateTime(log.timestamp) }}</span>
              </div>
              <div class="timeline-hash">
                <span class="label">Hash:</span>
                <code>{{ truncateHash(log.hash) }}</code>
                <span v-if="log.anchored" class="anchor-badge">🔗 Anchored</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <!-- Blockchain Info -->
      <Card v-if="verificationResult.audit?.integrityStatus?.lastAnchorTx" class="blockchain-card">
        <h3>⛓️ Blockchain Anchor</h3>
        <div class="blockchain-info">
          <div class="info-item">
            <span class="label">Transaction Hash</span>
            <code class="tx-hash">{{ verificationResult.audit.integrityStatus.lastAnchorTx }}</code>
          </div>
          <div class="info-item">
            <span class="label">Block Number</span>
            <span class="value">{{ verificationResult.audit.integrityStatus.lastAnchorBlock }}</span>
          </div>
          <a 
            :href="`https://amoy.polygonscan.com/tx/${verificationResult.audit.integrityStatus.lastAnchorTx}`"
            target="_blank"
            class="explorer-link"
          >
            View on PolygonScan →
          </a>
        </div>
      </Card>
    </div>

    <!-- Empty State -->
    <Card v-else-if="!isLoading && hasSearched" class="empty-state">
      <p>📭 Booking tidak ditemukan atau tidak memiliki audit log.</p>
    </Card>

    <!-- Recent Bookings -->
    <Card v-if="recentRentals.length > 0" class="recent-section">
      <h3>📚 Booking Terbaru dengan Audit Log</h3>
      <div class="recent-list">
        <div 
          v-for="rental in recentRentals" 
          :key="rental.id"
          class="recent-item"
          @click="searchRef = rental.bookingRef; searchBooking()"
        >
          <span class="ref">{{ rental.bookingRef || 'No Ref' }}</span>
          <span class="model">{{ rental.bike?.model }}</span>
          <span class="status" :class="rental.status?.toLowerCase()">{{ rental.status }}</span>
        </div>
      </div>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Card from '../components/ui/Card.vue'
import Button from '../components/ui/Button.vue'
import Input from '../components/ui/Input.vue'

// State
const searchRef = ref('')
const isLoading = ref(false)
const hasSearched = ref(false)
const verificationResult = ref<Record<string, unknown> | null>(null)
const recentRentals = ref<Array<Record<string, unknown>>>([])

// Methods
async function searchBooking() {
  if (!searchRef.value) return
  
  isLoading.value = true
  hasSearched.value = true
  verificationResult.value = null
  
  try {
    const response = await fetch(`/api/verify-booking?bookingRef=${encodeURIComponent(searchRef.value)}`)
    const data = await response.json()
    
    if (data.success) {
      verificationResult.value = data
    }
  } catch (error) {
    console.error('Failed to verify booking:', error)
  } finally {
    isLoading.value = false
  }
}

async function loadRecentRentals() {
  try {
    const response = await fetch('/api/rentals')
    const data = await response.json()
    
    // Filter only those with bookingRef
    recentRentals.value = (data || [])
      .filter((r: Record<string, unknown>) => r.bookingRef)
      .slice(0, 5)
  } catch (error) {
    console.error('Failed to load recent rentals:', error)
  }
}

function formatDate(date: string | Date | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('id-ID')
}

function formatDateTime(date: string | Date | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleString('id-ID')
}

function formatCurrency(amount: number | undefined): string {
  if (!amount) return '0'
  return amount.toLocaleString('id-ID')
}

function truncateHash(hash: string): string {
  if (!hash) return ''
  return `${hash.slice(0, 12)}...${hash.slice(-8)}`
}

function getActionIcon(action: string): string {
  const icons: Record<string, string> = {
    'CREATED': '📝',
    'CONFIRMED': '✅',
    'PICKED_UP': '🏍️',
    'RETURNED': '🔙',
    'COMPLETED': '🎉',
    'CANCELLED': '❌',
    'MODIFIED': '✏️'
  }
  return icons[action] || '📌'
}

onMounted(() => {
  loadRecentRentals()
  
  // Check for query parameter and auto-search
  const urlParams = new URLSearchParams(window.location.search)
  const refParam = urlParams.get('ref')
  if (refParam) {
    searchRef.value = refParam
    searchBooking()
  }
})
</script>

<style scoped>
.audit-page {
  max-width: 900px;
  margin: 0 auto;
  padding: var(--spacing-lg);
}

.page-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.page-header h1 {
  font-size: 2rem;
  margin-bottom: var(--spacing-sm);
  background: linear-gradient(135deg, var(--color-primary), #6366f1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  color: var(--color-text-muted);
}

.search-section {
  margin-bottom: var(--spacing-lg);
}

.search-section h2 {
  margin-bottom: var(--spacing-md);
}

.search-form {
  display: flex;
  gap: var(--spacing-md);
  align-items: flex-end;
}

.search-form > :first-child {
  flex: 1;
}

.results-section {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.status-card {
  border-left: 4px solid var(--color-success);
}

.status-card.invalid {
  border-left-color: var(--color-error);
  background: rgba(239, 68, 68, 0.1);
}

.status-card.valid {
  background: rgba(34, 197, 94, 0.1);
}

.status-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.status-icon {
  font-size: 2.5rem;
}

.status-header h3 {
  margin: 0;
}

.status-header p {
  margin: 0;
  color: var(--color-text-muted);
}

.status-details {
  display: flex;
  gap: var(--spacing-xl);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--color-border);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item .label {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.detail-item .value {
  font-weight: 600;
}

.detail-item .value.verified {
  color: var(--color-success);
}

.booking-info h3,
.timeline-card h3,
.blockchain-card h3,
.recent-section h3 {
  margin-bottom: var(--spacing-md);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-md);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.info-item .value {
  font-weight: 500;
}

.info-item .value.code {
  font-family: monospace;
  background: var(--color-background);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-badge.active {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.status-badge.completed {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.status-badge.cancelled {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.timeline {
  position: relative;
  padding-left: 32px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 12px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--color-border);
}

.timeline-item {
  position: relative;
  padding-bottom: var(--spacing-md);
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-dot {
  position: absolute;
  left: -32px;
  width: 24px;
  height: 24px;
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.timeline-dot.anchored {
  border-color: var(--color-primary);
  background: rgba(var(--color-primary-rgb), 0.1);
}

.timeline-content {
  background: var(--color-background);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.timeline-header .action {
  font-weight: 600;
}

.timeline-header .time {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.timeline-hash {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: 0.85rem;
}

.timeline-hash code {
  font-family: monospace;
  background: var(--color-surface);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.anchor-badge {
  background: rgba(99, 102, 241, 0.2);
  color: #6366f1;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.blockchain-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.tx-hash {
  font-family: monospace;
  font-size: 0.85rem;
  word-break: break-all;
  background: var(--color-background);
  padding: var(--spacing-sm);
  border-radius: var(--radius-sm);
}

.explorer-link {
  color: var(--color-primary);
  text-decoration: none;
  font-weight: 500;
}

.explorer-link:hover {
  text-decoration: underline;
}

.empty-state {
  text-align: center;
  padding: var(--spacing-xl);
  color: var(--color-text-muted);
}

.recent-section {
  margin-top: var(--spacing-lg);
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.recent-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-background);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
}

.recent-item:hover {
  background: var(--color-surface);
  transform: translateX(4px);
}

.recent-item .ref {
  font-family: monospace;
  font-weight: 600;
  color: var(--color-primary);
}

.recent-item .model {
  flex: 1;
}

.recent-item .status {
  font-size: 0.85rem;
  padding: 2px 8px;
  border-radius: 999px;
}

@media (max-width: 640px) {
  .search-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .status-details {
    flex-direction: column;
    gap: var(--spacing-md);
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
