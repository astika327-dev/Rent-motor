<template>
  <nav class="navbar">
    <div class="container navbar-container">
      <!-- Logo -->
      <NuxtLink to="/" class="logo">
        <span class="logo-text">
          Bali<span class="logo-accent">Ride</span>
        </span>
      </NuxtLink>

      <!-- Hamburger Toggle (Mobile) -->
      <button
        class="hamburger"
        @click="isMenuOpen = !isMenuOpen"
        :aria-expanded="isMenuOpen"
        aria-label="Toggle navigation menu"
      >
        <span class="hamburger-line" :class="{ active: isMenuOpen }"></span>
        <span class="hamburger-line" :class="{ active: isMenuOpen }"></span>
        <span class="hamburger-line" :class="{ active: isMenuOpen }"></span>
      </button>

      <!-- Navigation Links -->
      <div class="nav-links" :class="{ open: isMenuOpen }">
        <NuxtLink to="/booking" class="nav-link" @click="isMenuOpen = false">
          🏍️ Rent a Bike
        </NuxtLink>
        <NuxtLink to="/my-booking" class="nav-link" @click="isMenuOpen = false">
          📋 My Booking
        </NuxtLink>
        <NuxtLink to="/audit" class="nav-link" @click="isMenuOpen = false">
          🔗 Audit Trail
        </NuxtLink>
        <NuxtLink
          to="/dashboard"
          class="nav-link admin-link"
          @click="isMenuOpen = false"
        >
          ⚙️ Admin
        </NuxtLink>
      </div>

      <!-- Overlay for mobile menu -->
      <div v-if="isMenuOpen" class="overlay" @click="isMenuOpen = false"></div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from "vue";

const isMenuOpen = ref(false);
</script>

<style scoped>
.navbar {
  border-bottom: 1px solid var(--color-border);
  background-color: white;
  padding: var(--spacing-md) 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.logo {
  text-decoration: none;
  color: inherit;
  z-index: 101;
}

.logo-text {
  font-size: 1.5rem;
  font-weight: bold;
  font-family: var(--font-family-serif);
  color: var(--color-primary);
}

.logo-accent {
  color: var(--color-secondary);
}

/* Desktop Navigation */
.nav-links {
  display: flex;
  gap: var(--spacing-lg);
}

.nav-link {
  text-decoration: none;
  color: var(--color-text-main);
  font-weight: 500;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-sm);
  transition: all 0.2s ease;
}

.nav-link:hover {
  background-color: rgba(26, 77, 46, 0.1);
  color: var(--color-primary);
}

/* Hamburger Button - Hidden on desktop */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: space-around;
  width: 32px;
  height: 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: 101;
}

.hamburger-line {
  width: 100%;
  height: 3px;
  background-color: var(--color-primary);
  border-radius: 3px;
  transition: all 0.3s ease;
  transform-origin: center;
}

/* Hamburger Animation */
.hamburger-line.active:nth-child(1) {
  transform: rotate(45deg) translate(6px, 6px);
}

.hamburger-line.active:nth-child(2) {
  opacity: 0;
}

.hamburger-line.active:nth-child(3) {
  transform: rotate(-45deg) translate(6px, -6px);
}

/* Overlay */
.overlay {
  display: none;
}

/* Mobile Styles */
@media (max-width: 768px) {
  .hamburger {
    display: flex;
  }

  .nav-links {
    position: fixed;
    top: 0;
    right: -100%;
    width: 70%;
    max-width: 300px;
    height: 100vh;
    background-color: white;
    flex-direction: column;
    padding: 80px var(--spacing-lg) var(--spacing-lg);
    gap: var(--spacing-sm);
    box-shadow: -5px 0 20px rgba(0, 0, 0, 0.1);
    transition: right 0.3s ease;
    z-index: 100;
  }

  .nav-links.open {
    right: 0;
  }

  .nav-link {
    padding: var(--spacing-md);
    font-size: 1.1rem;
    border-bottom: 1px solid var(--color-border);
  }

  .nav-link:last-child {
    border-bottom: none;
  }

  .overlay {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 99;
  }
}
</style>
