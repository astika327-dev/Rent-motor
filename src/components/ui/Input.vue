<template>
  <div :style="{ marginBottom: 'var(--spacing-md)', width: '100%' }">
    <label
      v-if="label"
      :for="id"
      :style="{
        display: 'block',
        marginBottom: 'var(--spacing-xs)',
        fontWeight: '500',
        fontSize: '0.9rem',
        color: 'var(--color-text-main)',
      }"
    >
      {{ label }}
    </label>
    <input
      :id="id"
      :value="modelValue"
      :class="className"
      :style="{
        width: '100%',
        padding: 'var(--spacing-sm) var(--spacing-md)',
        borderRadius: 'var(--radius-md)',
        border: `1px solid ${error ? 'var(--color-accent)' : 'var(--color-border)'}`,
        backgroundColor: 'var(--color-surface)',
        fontSize: '1rem',
        outline: 'none',
        ...style,
      }"
      v-bind="$attrs"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span
      v-if="error"
      :style="{
        color: 'var(--color-accent)',
        fontSize: '0.8rem',
        marginTop: '4px',
        display: 'block'
      }"
    >
      {{ error }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue'

const props = defineProps<{
  modelValue?: string | number
  label?: string
  error?: string
  className?: string
  style?: Record<string, string | number>
}>()

const id = useId()

defineEmits(['update:modelValue'])
</script>
