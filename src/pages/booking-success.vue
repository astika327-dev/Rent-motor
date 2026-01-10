<template>
  <main>
    <Navbar />
    <div class="container success-container">
      <!-- Success Animation -->
      <div class="success-icon">
        <div class="checkmark">✓</div>
      </div>

      <h1 class="text-serif success-title">Booking Berhasil! 🎉</h1>
      <p class="success-subtitle">Terima kasih telah memilih BaliRide</p>

      <!-- Booking Details Card -->
      <Card class="booking-card" v-if="bookingData">
        <h2 class="card-title">📋 Detail Booking Anda</h2>

        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">Motor</span>
            <span class="detail-value">{{ bookingData.bikeName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Nama</span>
            <span class="detail-value">{{ bookingData.userName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Kontak</span>
            <span class="detail-value">{{ bookingData.userContact }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tanggal Sewa</span>
            <span class="detail-value"
              >{{ bookingData.startDate }} - {{ bookingData.endDate }}</span
            >
          </div>
          <div class="detail-item">
            <span class="detail-label">Durasi</span>
            <span class="detail-value">{{ bookingData.days }} Hari</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Metode Pembayaran</span>
            <span
              class="detail-value payment-badge"
              :class="bookingData.paymentMethod"
            >
              {{
                bookingData.paymentMethod === "bank"
                  ? "🏦 Transfer Bank"
                  : "💵 Cash"
              }}
            </span>
          </div>
          <div class="detail-item total">
            <span class="detail-label">Total Pembayaran</span>
            <span class="detail-value price"
              >IDR {{ bookingData.totalCost?.toLocaleString() }}</span
            >
          </div>
        </div>

        <!-- Booking Reference & Blockchain Badge -->
        <div class="blockchain-info" v-if="bookingData.bookingRef">
          <div class="ref-badge">
            <span class="ref-icon">🔗</span>
            <div class="ref-content">
              <span class="ref-label">Booking Reference</span>
              <span class="ref-value">{{ bookingData.bookingRef }}</span>
            </div>
          </div>
          <p class="blockchain-note">
            ✅ Booking ini tercatat dengan <strong>hash chain</strong> yang tidak bisa dimanipulasi
          </p>
          <NuxtLink :to="`/audit?ref=${bookingData.bookingRef}`" class="audit-link">
            🔍 Verifikasi di Audit Trail →
          </NuxtLink>
        </div>

        <!-- Payment Instructions -->
        <div class="payment-info" v-if="bookingData.paymentMethod === 'bank'">
          <h3>📱 Instruksi Transfer Bank</h3>
          <div class="bank-details">
            <p><strong>Bank:</strong> BCA</p>
            <p><strong>No. Rekening:</strong> 1234567890</p>
            <p><strong>Atas Nama:</strong> BaliRide Rental</p>
          </div>
          <p class="note">
            Kirim bukti transfer via WhatsApp ke nomor yang tertera di bawah.
          </p>
        </div>

        <div class="payment-info" v-else>
          <h3>💵 Pembayaran Cash</h3>
          <p>
            Silakan siapkan uang tunai sesuai total pembayaran. Pembayaran
            dilakukan saat pengambilan motor.
          </p>
        </div>
      </Card>

      <!-- Next Steps -->
      <Card class="next-steps-card">
        <h3>📍 Langkah Selanjutnya</h3>
        <ol class="steps-list">
          <li>Hubungi kami via WhatsApp untuk konfirmasi</li>
          <li>Siapkan KTP/Passport untuk verifikasi</li>
          <li>Datang ke lokasi pengambilan motor</li>
          <li>Nikmati perjalanan Anda di Bali! 🌴</li>
        </ol>

        <div class="contact-buttons">
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            class="whatsapp-btn"
          >
            📲 Hubungi via WhatsApp
          </a>
        </div>
      </Card>

      <div class="action-buttons">
        <NuxtLink to="/">
          <Button variant="outline">← Kembali ke Home</Button>
        </NuxtLink>
        <NuxtLink to="/my-booking">
          <Button>Lihat Booking Saya</Button>
        </NuxtLink>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import Navbar from "~/components/Navbar.vue";
import Card from "~/components/ui/Card.vue";
import Button from "~/components/ui/Button.vue";

interface BookingData {
  bikeName: string;
  userName: string;
  userContact: string;
  startDate: string;
  endDate: string;
  days: number;
  totalCost: number;
  paymentMethod: string;
  bookingRef?: string;  // Blockchain audit reference
}

const bookingData = ref<BookingData | null>(null);

onMounted(() => {
  // Get booking data from localStorage
  const storedData = localStorage.getItem("lastBooking");
  if (storedData) {
    bookingData.value = JSON.parse(storedData);
  }
});
</script>

<style scoped>
.success-container {
  padding: var(--spacing-2xl) var(--spacing-md);
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
}

.success-icon {
  width: 100px;
  height: 100px;
  background: linear-gradient(
    135deg,
    var(--color-primary),
    var(--color-secondary)
  );
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--spacing-lg);
  animation: scaleIn 0.5s ease-out;
}

@keyframes scaleIn {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

.checkmark {
  color: white;
  font-size: 3rem;
  font-weight: bold;
}

.success-title {
  font-size: 2rem;
  color: var(--color-primary);
  margin-bottom: var(--spacing-sm);
}

.success-subtitle {
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-xl);
}

.booking-card,
.next-steps-card {
  text-align: left;
  margin-bottom: var(--spacing-lg);
}

.card-title {
  font-size: 1.3rem;
  margin-bottom: var(--spacing-lg);
  color: var(--color-primary);
}

.detail-grid {
  display: grid;
  gap: var(--spacing-md);
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--color-border);
}

.detail-item.total {
  border-bottom: none;
  padding-top: var(--spacing-md);
  margin-top: var(--spacing-sm);
  border-top: 2px solid var(--color-primary);
}

.detail-label {
  color: var(--color-text-muted);
}

.detail-value {
  font-weight: 600;
}

.detail-value.price {
  color: var(--color-primary);
  font-size: 1.3rem;
}

.payment-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.9rem;
}

.payment-badge.bank {
  background-color: #e3f2fd;
  color: #1565c0;
}

.payment-badge.cash {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.payment-info {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md);
  background-color: var(--color-background);
  border-radius: var(--radius-md);
}

.payment-info h3 {
  margin-bottom: var(--spacing-sm);
  color: var(--color-primary);
}

.bank-details {
  background: white;
  padding: var(--spacing-md);
  border-radius: var(--radius-sm);
  margin: var(--spacing-sm) 0;
}

.bank-details p {
  margin: var(--spacing-xs) 0;
}

.note {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  font-style: italic;
}

.steps-list {
  padding-left: var(--spacing-lg);
  margin: var(--spacing-md) 0;
}

.steps-list li {
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-main);
}

.contact-buttons {
  margin-top: var(--spacing-lg);
}

.whatsapp-btn {
  display: inline-block;
  background-color: #25d366;
  color: white;
  padding: var(--spacing-md) var(--spacing-xl);
  border-radius: var(--radius-md);
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s ease;
}

.whatsapp-btn:hover {
  background-color: #128c7e;
  transform: translateY(-2px);
}

.action-buttons {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
  margin-top: var(--spacing-lg);
}

@media (max-width: 480px) {
  .detail-item {
    flex-direction: column;
    gap: var(--spacing-xs);
  }

  .action-buttons {
    flex-direction: column;
  }
}

/* Blockchain Info Section */
.blockchain-info {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md);
  background: linear-gradient(135deg, #1a4d2e10, #f5b04110);
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-md);
}

.ref-badge {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
}

.ref-icon {
  font-size: 1.5rem;
}

.ref-content {
  display: flex;
  flex-direction: column;
}

.ref-label {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.ref-value {
  font-family: monospace;
  font-size: 1.1rem;
  font-weight: bold;
  color: var(--color-primary);
}

.blockchain-note {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-sm);
}

.audit-link {
  display: inline-block;
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
  padding: var(--spacing-xs) 0;
  transition: all 0.2s ease;
}

.audit-link:hover {
  text-decoration: underline;
  transform: translateX(4px);
}
</style>
