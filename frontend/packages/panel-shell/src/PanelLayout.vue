<script setup lang="ts">
import { UiAlert, UiButton, UiIcon } from '@whitelabel/ui'
import { computed, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'

import { useAuth, usePanel, type NavItem } from './context'
import { navSections } from './nav'
import PanelNav from './PanelNav.vue'
import { useErrorStore } from './stores/errors'

defineProps<{ title: string }>()

const errors = useErrorStore()
const auth = useAuth()
const panel = usePanel()
const route = useRoute()
const router = useRouter()
const menu = ref<HTMLDialogElement>()

// The menu appears only on private pages. Public pages, such as sign-in, keep
// the simple layout even after the session starts, so a flow that is still on
// screen (the recovery codes after enrolling two-step verification) stays put.
const chrome = computed(() => auth.isAuthenticated && !route.meta.public)

const sections = computed(() =>
  navSections(
    [
      { to: '/', label: 'Início', icon: 'home' },
      ...panel.navigation,
      { to: '/equipe', label: 'Equipe', permission: 'team:read', icon: 'users', group: 'Conta' },
      { to: '/auditoria', label: 'Auditoria', permission: 'audit:read', icon: 'activity', group: 'Conta' },
      { to: '/seguranca', label: 'Segurança', icon: 'shield', group: 'Conta' },
    ] satisfies NavItem[],
    (permission) => auth.can(permission),
  ),
)

const initials = computed(() =>
  (auth.user?.name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join(''),
)

// Any navigation from the menu closes it.
watch(() => route.fullPath, () => menu.value?.close())

function closeOnBackdrop(event: MouseEvent) {
  if (event.target === menu.value) menu.value?.close()
}

async function signOut() {
  try {
    await auth.logout()
  } finally {
    await router.push({ name: 'login' })
  }
}
</script>

<template>
  <div class="min-h-dvh" :class="chrome ? 'lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]' : 'flex flex-col'">
    <aside v-if="chrome" class="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface lg:flex">
      <p class="px-6 pb-3 pt-5 font-display text-xl text-ink">{{ title }}</p>
      <div class="flex-1 overflow-y-auto px-3 pb-6">
        <PanelNav :sections="sections" label="Principal" />
      </div>
      <div class="flex items-center gap-3 border-t border-line p-4">
        <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary" aria-hidden="true">{{ initials }}</span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-ink">{{ auth.user?.name }}</p>
          <p class="truncate text-xs text-muted">{{ auth.user?.email }}</p>
        </div>
        <button type="button" class="inline-flex size-10 cursor-pointer items-center justify-center rounded-control text-muted hover:bg-ink-soft hover:text-ink" @click="signOut">
          <UiIcon name="logout" :size="18" /><span class="sr-only">Sair</span>
        </button>
      </div>
    </aside>

    <div class="min-w-0" :class="chrome ? '' : 'flex flex-1 flex-col'">
      <header v-if="chrome" class="sticky top-0 z-20 flex min-h-14 items-center gap-2 border-b border-line bg-surface px-2 lg:hidden">
        <button type="button" class="inline-flex size-11 cursor-pointer items-center justify-center rounded-control text-ink hover:bg-ink-soft" aria-haspopup="dialog" @click="menu?.showModal()">
          <UiIcon name="menu" :size="22" /><span class="sr-only">Menu</span>
        </button>
        <p class="truncate font-display text-lg text-ink">{{ title }}</p>
      </header>
      <header v-else class="px-4 py-6 text-center sm:px-6">
        <p class="font-display text-xl text-ink">{{ title }}</p>
      </header>

      <main class="mx-auto w-full max-w-6xl px-4" :class="chrome ? 'py-8 sm:px-8 lg:py-10' : 'flex-1 pb-12 pt-4 sm:px-6 sm:pt-10'">
        <UiAlert v-if="errors.message" class="mb-6" :title="errors.message">
          <UiButton class="mt-2" @click="errors.dismiss()">Fechar</UiButton>
        </UiAlert>
        <RouterView />
      </main>
    </div>

    <dialog v-if="chrome" ref="menu" aria-label="Menu" class="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-surface p-0 text-ink backdrop:bg-black/40 lg:hidden" @click="closeOnBackdrop">
      <div class="flex h-full flex-col">
        <div class="flex items-center justify-between border-b border-line px-4 py-2">
          <p class="truncate font-display text-lg">{{ title }}</p>
          <button type="button" class="inline-flex size-11 cursor-pointer items-center justify-center rounded-control hover:bg-ink-soft" @click="menu?.close()">
            <UiIcon name="close" /><span class="sr-only">Fechar menu</span>
          </button>
        </div>
        <div class="flex-1 overflow-y-auto px-3 py-4">
          <PanelNav :sections="sections" label="Menu do painel" />
        </div>
        <div class="border-t border-line p-3">
          <p class="truncate px-3 text-sm font-semibold text-ink">{{ auth.user?.name }}</p>
          <button type="button" class="mt-1 flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-control px-3 text-sm font-semibold text-muted hover:bg-ink-soft hover:text-ink" @click="signOut">
            <UiIcon name="logout" :size="18" />Sair
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>
