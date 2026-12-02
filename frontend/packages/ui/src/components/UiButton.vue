<script setup lang="ts">
export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

withDefaults(defineProps<{ type?: 'button' | 'submit'; disabled?: boolean; variant?: ButtonVariant; size?: 'md' | 'lg' }>(), {
  type: 'button',
  disabled: false,
  variant: 'primary',
  size: 'md',
})

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  secondary: 'border border-primary bg-surface text-primary hover:bg-primary-soft',
  ghost: 'text-primary hover:bg-primary-soft',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-control font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
    :class="[variants[variant], size === 'lg' ? 'min-h-12 px-6 text-base' : 'min-h-11 px-4 text-sm']"
  >
    <slot />
  </button>
</template>
