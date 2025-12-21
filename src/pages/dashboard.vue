<template>
  <main>
    <Navbar />
    <div
      class="container"
      :style="{ padding: 'var(--spacing-2xl) var(--spacing-md)' }"
    >
      <div
        :style="{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--spacing-xl)',
        }"
      >
        <h1 class="text-serif" :style="{ fontSize: '2rem' }">
          Admin Dashboard
        </h1>
        <Button variant="outline" size="sm" @click="handleLogout">
          🚪 Logout
        </Button>
      </div>

      <div v-if="pending">Loading rentals...</div>
      <div v-else-if="error">Error: {{ error.message }}</div>
      <div v-else>
        <Card v-if="!rentals || rentals.length === 0">
          <p :style="{ color: 'var(--color-text-muted)' }">
            No active rentals currently.
          </p>
        </Card>

        <div v-else :style="{ display: 'grid', gap: 'var(--spacing-md)' }">
          <Card
            v-for="rental in rentals"
            :key="rental.id"
            :style="{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 'var(--spacing-md)',
            }"
          >
            <div>
              <div
                :style="{
                  fontWeight: 'bold',
                  fontSize: '1.2rem',
                  color: 'var(--color-primary)',
                }"
              >
                {{ rental.bike.model }}
              </div>
              <div :style="{ color: 'var(--color-text-muted)' }">
                {{ rental.bike.plateNumber }}
              </div>
            </div>

            <div>
              <div
                :style="{
                  fontSize: '0.9rem',
                  color: 'var(--color-text-muted)',
                }"
              >
                Renter
              </div>
              <div>{{ rental.userName }} ({{ rental.userContact }})</div>
            </div>

            <div>
              <div
                :style="{
                  fontSize: '0.9rem',
                  color: 'var(--color-text-muted)',
                }"
              >
                Return Due
              </div>
              <div :style="getOverdueStyle(rental.endDate)">
                {{ new Date(rental.endDate).toLocaleDateString() }} ({{
                  getDaysLeft(rental.endDate)
                }})
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              @click="handleReturn(rental.id, rental.bikeId)"
            >
              Process Return
            </Button>
          </Card>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { useFetch } from "#app";
import { computed } from "vue";
import Navbar from "~/components/Navbar.vue";
import Button from "~/components/ui/Button.vue";
import Card from "~/components/ui/Card.vue";

// Proteksi halaman dengan middleware auth
definePageMeta({
  middleware: "auth",
});

// Fetch rentals on client mount or server side.
// Since this is admin dashboard, we can fetch on client or server.
const {
  data: rentals,
  pending,
  error,
  refresh,
} = await useFetch("/api/rentals");

const getDaysLeft = (endDateStr: string | Date) => {
  const now = new Date().getTime();
  const timeLeft = new Date(endDateStr).getTime() - now;
  const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
  const isOverdue = daysLeft < 0;
  return isOverdue
    ? `Overdue by ${Math.abs(daysLeft)} days`
    : `${daysLeft} days left`;
};

const getOverdueStyle = (endDateStr: string | Date) => {
  const now = new Date().getTime();
  const timeLeft = new Date(endDateStr).getTime() - now;
  const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
  const isOverdue = daysLeft < 0;
  return {
    color: isOverdue ? "var(--color-accent)" : "inherit",
    fontWeight: isOverdue ? "bold" : "normal",
  };
};

const handleReturn = async (rentalId: string, bikeId: string) => {
  if (!confirm("Confirm return?")) return;

  try {
    await $fetch("/api/return", {
      method: "POST",
      body: { rentalId, bikeId },
    });
    refresh(); // Refresh list
  } catch (e) {
    alert("Failed to process return");
    console.error(e);
  }
};

const handleLogout = () => {
  const token = useCookie("admin_token");
  token.value = null;
  navigateTo("/login");
};
</script>
