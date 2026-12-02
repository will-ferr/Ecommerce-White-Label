<script setup lang="ts">
import { UiIcon } from '@whitelabel/ui'

defineProps<{ trail: { label: string; to?: string }[] }>()
</script>

<template>
  <nav aria-label="Trilha de navegação" class="text-sm">
    <ol class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted">
      <li class="flex items-center">
        <NuxtLink to="/" class="inline-flex min-h-8 items-center hover:text-ink hover:underline hover:underline-offset-4">Início</NuxtLink>
      </li>
      <li v-for="(step, index) in trail" :key="index" class="flex min-w-0 items-center gap-1.5">
        <UiIcon name="chevronRight" :size="14" />
        <NuxtLink v-if="step.to" :to="step.to" class="inline-flex min-h-8 items-center hover:text-ink hover:underline hover:underline-offset-4">{{ step.label }}</NuxtLink>
        <span v-else aria-current="page" class="truncate text-ink">{{ step.label }}</span>
      </li>
    </ol>
  </nav>
</template>
