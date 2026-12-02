<script setup lang="ts">
import { UiIcon } from '@whitelabel/ui'
import { RouterLink } from 'vue-router'

import type { NavSection } from './nav'

defineProps<{ sections: NavSection[]; label: string }>()
</script>

<template>
  <nav :aria-label="label" class="space-y-4">
    <div v-for="(section, index) in sections" :key="section.title ?? index">
      <p v-if="section.title" class="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted">{{ section.title }}</p>
      <ul class="space-y-0.5">
        <li v-for="link in section.items" :key="link.to">
          <!-- The home link is active only on the home page itself. -->
          <RouterLink
            :to="link.to"
            class="flex min-h-10 items-center gap-3 rounded-control px-3 text-sm lg:min-h-9 font-semibold text-muted transition-colors hover:bg-ink-soft hover:text-ink"
            :exact-active-class="link.to === '/' ? 'bg-primary-soft! text-primary!' : ''"
            :active-class="link.to === '/' ? '' : 'bg-primary-soft! text-primary!'"
          >
            <UiIcon v-if="link.icon" :name="link.icon" :size="18" />
            {{ link.label }}
          </RouterLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
