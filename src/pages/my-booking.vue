<template>
  <main>
    <Navbar />
    <div
      class="container"
      :style="{ padding: 'var(--spacing-2xl) var(--spacing-md)' }"
    >
      <h1 class="text-serif page-title">📋 Booking Saya</h1>
      <p class="page-subtitle">
        Masukkan nomor kontak untuk melihat status booking Anda
      </p>

      <!-- Search Form -->
      <Card class="search-card">
        <form @submit.prevent="searchBooking">
          <div class="form-group">
            <label>Nomor WhatsApp / Kontak</label>
            <Input
              v-model="searchContact"
              type="text"
              placeholder="Contoh: +62 812 1234 5678"
              required
            />
          </div>
          <Button type="submit" :fullWidth="true" :disabled="loading">
            {{ loading ? "Mencari..." : "🔍 Cari Booking" }}
          </Button>
        </form>
      </Card>

      <!-- Results -->
      <div v-if="searched">
        <div v-if="bookings.length === 0" class="no-results">
          <div class="empty-icon">📭</div>
          <h3>Tidak Ada Booking</h3>
          <p>Tidak ditemukan booking dengan nomor kontak tersebut.</p>
          <NuxtLink to="/booking">
            <Button variant="outline">Buat Booking Baru</Button>
          </NuxtLink>
        </div>

        <div v-else class="bookings-list">
          <h2 class="section-title">Ditemukan {{ bookings.length }} Booking</h2>

          <Card
            v-for="booking in bookings"
            :key="booking.id"
            class="booking-item"
          >
            <div class="booking-header">
              <div class="bike-info">
                <h3>{{ booking.bike?.model || "Motor" }}</h3>
                <span class="plate">{{ booking.bike?.plateNumber }}</span>
              </div>
              <span class="status-badge" :class="booking.status.toLowerCase()">
                {{ booking.status === "ACTIVE" ? "🟢 Aktif" : "✅ Selesai" }}
              </span>
            </div>

            <div class="booking-details">
              <div class="detail-row">
                <span class="label">📅 Periode Sewa</span>
                <span
                  >{{ formatDate(booking.startDate) }} -
                  {{ formatDate(booking.endDate) }}</span
                >
              </div>
              <div class="detail-row">
                <span class="label">💰 Total</span>
                <span class="price"
                  >IDR {{ booking.totalCost?.toLocaleString() }}</span
                >
              </div>
              <div class="detail-row">
                <span class="label">👤 Atas Nama</span>
                <span>{{ booking.userName }}</span>
              </div>
            </div>

            <div v-if="booking.status === 'ACTIVE'" class="active-notice">
              <p>
                ⏰ Motor harus dikembalikan pada
                <strong>{{ formatDate(booking.endDate) }}</strong>
              </p>
            </div>
          </Card>
        </div>
      </div>

      <!-- Quick Check from localStorage -->
      <div v-if="lastBooking && !searched" class="last-booking">
        <h3>🕐 Booking Terakhir Anda</h3>
        <Card class="booking-item">
          <div class="booking-header">
            <div class="bike-info">
              <h3>{{ lastBooking.bikeName }}</h3>
            </div>
          </div>
          <div class="booking-details">
            <div class="detail-row">
              <span class="label">📅 Periode</span>
              <span
                >{{ lastBooking.startDate }} - {{ lastBooking.endDate }}</span
              >
            </div>
            <div class="detail-row">
              <span class="label">💰 Total</span>
              <span class="price"
                >IDR {{ lastBooking.totalCost?.toLocaleString() }}</span
              >
            </div>
          </div>
        </Card>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import Navbar from "~/components/Navbar.vue";
import Card from "~/components/ui/Card.vue";
import Button from "~/components/ui/Button.vue";
import Input from "~/components/ui/Input.vue";

interface Rental {
  id: string;
  userName: string;
  userContact: string;
  startDate: string;
  endDate: string;
  totalCost: number;
  status: string;
  bike?: {
    model: string;
    plateNumber: string;
  };
}

const searchContact = ref("");
const bookings = ref<Rental[]>([]);
const loading = ref(false);
const searched = ref(false);
const lastBooking = ref<any>(null);

onMounted(() => {
  const stored = localStorage.getItem("lastBooking");
  if (stored) {
    lastBooking.value = JSON.parse(stored);
  }
});

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const searchBooking = async () => {
  if (!searchContact.value) return;

  loading.value = true;
  searched.value = true;

  try {
    const data = await $fetch<Rental[]>("/api/my-rentals", {
      query: { contact: searchContact.value },
    });
    bookings.value = data;
  } catch (e) {
    console.error(e);
    bookings.value = [];
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  color: var(--color-primary);
  margin-bottom: var(--spacing-sm);
}

.page-subtitle {
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-xl);
}

.search-card {
  max-width: 500px;
  margin: 0 auto var(--spacing-xl);
}

.form-group {
  margin-bottom: var(--spacing-md);
}

.form-group label {
  display: block;
  margin-bottom: var(--spacing-xs);
  font-weight: 500;
}

.no-results {
  text-align: center;
  padding: var(--spacing-2xl);
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--spacing-md);
}

.no-results h3 {
  color: var(--color-primary);
  margin-bottom: var(--spacing-sm);
}

.no-results p {
  color: var(--color-text-muted);
  margin-bottom: var(--spacing-lg);
}

.section-title {
  font-size: 1.3rem;
  margin-bottom: var(--spacing-lg);
  color: var(--color-primary);
}

.bookings-list {
  max-width: 600px;
  margin: 0 auto;
}

.booking-item {
  margin-bottom: var(--spacing-md);
}

.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-md);
}

.bike-info h3 {
  margin: 0;
  color: var(--color-primary);
}

.plate {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.active {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-badge.completed {
  background-color: #e3f2fd;
  color: #1565c0;
}

.booking-details {
  display: grid;
  gap: var(--spacing-sm);
}

.detail-row {
  display: flex;
  justify-content: space-between;
}

.detail-row .label {
  color: var(--color-text-muted);
}

.detail-row .price {
  font-weight: 600;
  color: var(--color-primary);
}

.active-notice {
  margin-top: var(--spacing-md);
  padding: var(--spacing-sm);
  background-color: #fff3e0;
  border-radius: var(--radius-sm);
  font-size: 0.9rem;
}

.last-booking {
  max-width: 500px;
  margin: var(--spacing-xl) auto 0;
}

.last-booking h3 {
  margin-bottom: var(--spacing-md);
  color: var(--color-text-muted);
}
</style>
