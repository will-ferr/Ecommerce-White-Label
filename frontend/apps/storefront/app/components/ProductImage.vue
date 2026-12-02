<script setup lang="ts">
import type { Image } from '@whitelabel/api-client'
import { safeAssetUrl } from '@whitelabel/theme'

const props = withDefaults(defineProps<{ image: Image | null | undefined; name: string; decorative?: boolean; eager?: boolean }>(), {
  decorative: false,
  eager: false,
})

const source = computed(() => (props.image?.url ? safeAssetUrl(props.image.url) : undefined))
const initial = computed(() => props.name.trim().charAt(0).toUpperCase())
</script>

<template>
  <img
    v-if="source"
    :src="source"
    :alt="decorative ? '' : image?.alt || name"
    :loading="eager ? 'eager' : 'lazy'"
    decoding="async"
    class="aspect-square w-full rounded-card bg-ink-soft object-cover"
  />
  <!-- Without a photo, a soft panel in the store color keeps the grid even. -->
  <div
    v-else
    class="@container flex aspect-square w-full items-center justify-center rounded-card bg-primary-soft text-primary"
    :role="decorative ? 'presentation' : 'img'"
    :aria-label="decorative ? undefined : name"
  >
    <span class="font-display text-[clamp(1.25rem,32cqi,5rem)] leading-none" aria-hidden="true">{{ initial }}</span>
  </div>
</template>
