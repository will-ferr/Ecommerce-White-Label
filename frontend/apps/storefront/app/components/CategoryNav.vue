<script setup lang="ts">
import type { Category } from '@whitelabel/api-client'

defineProps<{ categories: Category[]; current?: string }>()
</script>

<template>
  <!-- Scrolls sideways on small screens instead of wrapping into many rows. -->
  <nav v-if="categories.length" aria-label="Filtrar por categoria" class="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <ul class="flex w-max gap-2 pb-1 sm:w-auto sm:flex-wrap">
      <li v-for="category in categories" :key="category.id">
        <NuxtLink
          :to="`/c/${category.slug}`"
          class="inline-flex min-h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors"
          :class="category.slug === current ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-ink hover:border-primary hover:text-primary'"
          :aria-current="category.slug === current ? 'page' : undefined"
        >
          {{ category.name }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
