<template>
  <main class="container" :style="{ paddingBottom: 'var(--spacing-2xl)' }">
    <Navbar />
    <div :style="{ textAlign: 'center', margin: 'var(--spacing-2xl) 0' }">
      <h1 class="text-serif" :style="{ fontSize: '2.5rem', marginBottom: 'var(--spacing-sm)' }">Book Your Ride</h1>
      <p :style="{ color: 'var(--color-text-muted)' }">Select a bike and start your Bali adventure.</p>
    </div>

    <div v-if="pending">Loading bikes...</div>
    <div v-else-if="error">Error loading bikes: {{ error.message }}</div>
    <BookingForm v-else :bikes="bikes || []" />
  </main>
</template>

<script setup lang="ts">
import { useFetch } from '#app' // Explicit import or auto-import
import BookingForm from '~/components/BookingForm.vue'
import Navbar from '~/components/Navbar.vue'

const { data: bikes, pending, error } = await useFetch('/api/bikes')
</script>
