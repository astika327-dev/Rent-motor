<template>
  <div
    :class="['card', className]"
    :style="{
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-sm)',
      padding: 'var(--spacing-lg)',
      border: '1px solid var(--color-border)',
      ...style,
    }"
  >
    <h3
      v-if="title"
      :style="{
        marginBottom: 'var(--spacing-md)',
        fontSize: '1.25rem',
        fontFamily: 'var(--font-family-serif)',
      }"
    >
      {{ title }}
    </h3>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  className?: string
  title?: string
  style?: Record<string, string | number>
}>()
</script>
