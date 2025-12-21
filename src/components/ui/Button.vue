<template>
  <button
    :class="['btn', className]"
    :style="buttonStyle"
    v-bind="$attrs"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  className?: string
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  style?: Record<string, string | number>
}>(), {
  className: '',
  variant: 'primary',
  size: 'md',
  fullWidth: false
})

defineEmits(['click'])

const baseStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'var(--radius-md)',
  fontWeight: '500',
  cursor: 'pointer',
  border: 'none',
  transition: 'all 0.2s ease',
}

const variants = {
  primary: {
    backgroundColor: 'var(--color-primary)',
    color: 'white',
  },
  secondary: {
    backgroundColor: 'var(--color-secondary)',
    color: 'white',
  },
  outline: {
    backgroundColor: 'transparent',
    border: '1px solid var(--color-primary)',
    color: 'var(--color-primary)',
  },
}

const sizes = {
  sm: { padding: '4px 12px', fontSize: '0.875rem' },
  md: { padding: '8px 16px', fontSize: '1rem' },
  lg: { padding: '12px 24px', fontSize: '1.125rem' },
}

const buttonStyle = computed(() => ({
  ...baseStyles,
  ...variants[props.variant],
  ...sizes[props.size],
  width: props.fullWidth ? '100%' : 'auto',
  ...props.style,
}))
</script>
