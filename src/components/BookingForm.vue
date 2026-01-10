<template>
  <form
    @submit.prevent="handleSubmit"
    class="space-y-6"
    :style="{ maxWidth: '800px', margin: '0 auto' }"
  >
    <div
      :style="{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 'var(--spacing-lg)',
      }"
    >
      <div class="bikes-grid">
        <h3 class="section-title">1. Choose Your Bike</h3>
        <div :style="{ display: 'grid', gap: 'var(--spacing-md)' }">
          <div
            v-for="b in bikes"
            :key="b.id"
            @click="b.isAvailable && (selectedBike = b.id)"
            :style="{
              padding: 'var(--spacing-md)',
              border: `2px solid ${
                selectedBike === b.id && b.isAvailable
                  ? 'var(--color-primary)'
                  : 'var(--color-border)'
              }`,
              borderRadius: 'var(--radius-md)',
              cursor: b.isAvailable ? 'pointer' : 'not-allowed',
              backgroundColor:
                selectedBike === b.id && b.isAvailable
                  ? 'rgba(26, 77, 46, 0.05)'
                  : 'white',
              display: 'flex',
              gap: 'var(--spacing-md)',
              alignItems: 'center',
              transition: 'all 0.2s ease',
              opacity: b.isAvailable ? 1 : 0.7,
              position: 'relative',
            }"
          >
            <!-- Gambar Motor -->
            <img
              :src="
                b.imageUrl ||
                'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=100&q=60'
              "
              :alt="b.model"
              :style="{
                width: '80px',
                height: '60px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-sm)',
                flexShrink: 0,
              }"
            />
            <div :style="{ flex: 1 }">
              <div
                :style="{ display: 'flex', alignItems: 'center', gap: '8px' }"
              >
                <strong :style="{ fontSize: '1.1rem' }">{{ b.model }}</strong>
                <!-- SOLD Badge -->
                <span v-if="!b.isAvailable" class="sold-badge"> SOLD </span>
              </div>
              <div
                :style="{
                  fontSize: '0.8rem',
                  color: 'var(--color-text-muted)',
                  marginTop: '2px',
                }"
              >
                {{ b.category }}
              </div>
              <!-- Availability Info -->
              <div
                v-if="!b.isAvailable && b.availableDate"
                :style="{
                  fontSize: '0.75rem',
                  color: '#e65100',
                  marginTop: '4px',
                  fontWeight: '500',
                }"
              >
                📅 Tersedia: {{ formatAvailableDate(b.availableDate) }}
              </div>
              <div
                :style="{
                  fontSize: '0.95rem',
                  color: b.isAvailable
                    ? 'var(--color-primary)'
                    : 'var(--color-text-muted)',
                  fontWeight: '600',
                  marginTop: '4px',
                }"
              >
                IDR {{ b.pricePerDay.toLocaleString() }}/day
              </div>
            </div>
            <span
              v-if="selectedBike === b.id && b.isAvailable"
              :style="{ color: 'var(--color-primary)', fontSize: '1.5rem' }"
              >✓</span
            >
          </div>
        </div>
      </div>

      <div class="form-details">
        <h3 class="section-title">2. Rental Details</h3>
        <Card>
          <Input
            label="Check-in Date"
            type="date"
            v-model="startDate"
            required
          />
          <Input
            label="Check-out Date"
            type="date"
            v-model="endDate"
            required
          />

          <h3 class="section-title" :style="{ marginTop: 'var(--spacing-lg)' }">
            3. Your Information
          </h3>
          <Input
            label="Full Name"
            v-model="userName"
            placeholder="John Doe"
            required
          />
          <Input
            label="WhatsApp / Contact"
            v-model="userContact"
            placeholder="+62 812..."
            required
          />

          <h3 class="section-title" :style="{ marginTop: 'var(--spacing-lg)' }">
            4. Payment Method
          </h3>
          <div class="payment-options">
            <div
              class="payment-option"
              :class="{ active: paymentMethod === 'bank' }"
              @click="paymentMethod = 'bank'"
            >
              <span class="payment-icon">🏦</span>
              <div class="payment-info">
                <strong>Transfer Bank</strong>
                <span>Bayar via transfer BCA</span>
              </div>
              <span v-if="paymentMethod === 'bank'" class="check">✓</span>
            </div>
            <div
              class="payment-option"
              :class="{ active: paymentMethod === 'cash' }"
              @click="paymentMethod = 'cash'"
            >
              <span class="payment-icon">💵</span>
              <div class="payment-info">
                <strong>Cash</strong>
                <span>Bayar tunai saat ambil motor</span>
              </div>
              <span v-if="paymentMethod === 'cash'" class="check">✓</span>
            </div>
          </div>

          <h3 class="section-title" :style="{ marginTop: 'var(--spacing-lg)' }">
            5. Verification
          </h3>
          <div :style="{ marginBottom: 'var(--spacing-md)' }">
            <label
              :style="{
                display: 'block',
                marginBottom: '8px',
                fontWeight: '500',
              }"
              >Upload ID Card / Passport</label
            >
            <input
              type="file"
              ref="fileInput"
              required
              :style="{
                width: '100%',
                padding: '8px',
                border: '1px solid var(--color-border)',
                borderRadius: '4px',
              }"
            />
          </div>

          <div
            v-if="totalCost > 0"
            :style="{
              marginTop: 'var(--spacing-lg)',
              padding: 'var(--spacing-md)',
              backgroundColor: 'var(--color-background)',
              borderRadius: 'var(--radius-md)',
            }"
          >
            <div
              :style="{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '4px',
              }"
            >
              <span>Duration:</span>
              <b>{{ days }} Days</b>
            </div>
            <div
              :style="{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.2rem',
                color: 'var(--color-primary)',
              }"
            >
              <span>Total:</span>
              <b>IDR {{ totalCost.toLocaleString() }}</b>
            </div>
          </div>

          <Button
            type="submit"
            fullWidth
            size="lg"
            :style="{ marginTop: 'var(--spacing-lg)' }"
            :disabled="!selectedBike || !startDate || !endDate || isSubmitting"
          >
            {{ isSubmitting ? "Booking..." : "Confirm Booking" }}
          </Button>
        </Card>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import Button from "./ui/Button.vue";
import Input from "./ui/Input.vue";
import Card from "./ui/Card.vue";

interface Bike {
  id: string;
  model: string;
  category: string;
  pricePerDay: number;
  imageUrl: string | null;
  isAvailable: boolean;
  availableDate: string | null;
}

const props = defineProps<{ bikes: Bike[] }>();
const router = useRouter();

const selectedBike = ref("");
const startDate = ref("");
const endDate = ref("");
const userName = ref("");
const userContact = ref("");
const paymentMethod = ref("cash");
const fileInput = ref<HTMLInputElement | null>(null);
const isSubmitting = ref(false);

const bike = computed(() =>
  props.bikes.find((b) => b.id === selectedBike.value)
);
const days = computed(() =>
  startDate.value && endDate.value
    ? Math.ceil(
        (new Date(endDate.value).getTime() -
          new Date(startDate.value).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0
);
const totalCost = computed(() =>
  bike.value && days.value > 0 ? days.value * bike.value.pricePerDay : 0
);

// Format tanggal ketersediaan motor
const formatAvailableDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const handleSubmit = async () => {
  if (!selectedBike.value || !startDate.value || !endDate.value) return;

  isSubmitting.value = true;
  const formData = new FormData();
  formData.append("bikeId", selectedBike.value);
  formData.append("userName", userName.value);
  formData.append("userContact", userContact.value);
  formData.append("startDate", startDate.value);
  formData.append("endDate", endDate.value);
  formData.append("totalCost", totalCost.value.toString());

  if (fileInput.value?.files?.[0]) {
    formData.append("document", fileInput.value.files[0]);
  }

  try {
    const response = await $fetch<{
      success: boolean;
      rental: { id: string };
      blockchain?: { bookingRef: string; hash: string };
    }>("/api/rental", {
      method: "POST",
      body: formData,
    });

    // Simpan data booking ke localStorage untuk halaman sukses
    const bookingData = {
      bikeName: bike.value?.model || "",
      userName: userName.value,
      userContact: userContact.value,
      startDate: startDate.value,
      endDate: endDate.value,
      days: days.value,
      totalCost: totalCost.value,
      paymentMethod: paymentMethod.value,
      // Include blockchain booking reference if available
      bookingRef: response.blockchain?.bookingRef || null,
    };
    localStorage.setItem("lastBooking", JSON.stringify(bookingData));

    // Redirect ke halaman sukses
    router.push("/booking-success");
  } catch (e) {
    alert("Booking failed. Please try again.");
    console.error(e);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.section-title {
  font-family: var(--font-family-serif);
  font-size: 1.5rem;
  margin-bottom: var(--spacing-md);
  color: var(--color-primary);
}

.payment-options {
  display: grid;
  gap: var(--spacing-sm);
}

.payment-option {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-option:hover {
  border-color: var(--color-primary);
  background-color: rgba(26, 77, 46, 0.02);
}

.payment-option.active {
  border-color: var(--color-primary);
  background-color: rgba(26, 77, 46, 0.05);
}

.payment-icon {
  font-size: 2rem;
}

.payment-info {
  flex: 1;
}

.payment-info strong {
  display: block;
  margin-bottom: 2px;
}

.payment-info span {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.payment-option .check {
  color: var(--color-primary);
  font-size: 1.5rem;
  font-weight: bold;
}

.sold-badge {
  background-color: #ff5252;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
</style>
