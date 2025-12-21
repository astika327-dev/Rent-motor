<template>
  <nav
    :style="{
      borderBottom: '1px solid var(--color-border)',
      backgroundColor: 'white',
      padding: 'var(--spacing-md) 0'
    }"
  >
    <div
      class="container"
      :style="{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }"
    >
      <NuxtLink href="/" :style="{ textDecoration: 'none', color: 'inherit' }">
        <div :style="{ display: 'flex', alignItems: 'center', gap: '8px' }">
          <span :style="{ fontSize: '1.5rem', fontWeight: 'bold', fontFamily: 'var(--font-family-serif)', color: 'var(--color-primary)' }">
            Bali<span :style="{ color: 'var(--color-secondary)' }">Ride</span>
          </span>
        </div>
      </NuxtLink>

      <div :style="{ display: 'flex', gap: 'var(--spacing-lg)' }">
        <NuxtLink href="/booking" :style="{ textDecoration: 'none', color: 'var(--color-text-main)', fontWeight: 500 }">
          Rent a Bike
        </NuxtLink>
        <NuxtLink href="/dashboard" :style="{ textDecoration: 'none', color: 'var(--color-text-main)', fontWeight: 500 }">
          Admin Dashboard
        </NuxtLink>
      </div>
    </div>
  </nav>
</template>
