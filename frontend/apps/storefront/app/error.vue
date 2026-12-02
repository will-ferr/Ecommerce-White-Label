<script setup lang="ts">
import type { NuxtError } from '#app'
import { UiIcon } from '@whitelabel/ui'

const props = defineProps<{ error: NuxtError }>()

const MESSAGES: Record<string, { title: string; text: string }> = {
  STORE_NOT_FOUND: {
    title: 'Loja não encontrada',
    text: 'Nenhuma loja está configurada neste endereço.',
  },
  STORE_UNAVAILABLE: {
    title: 'Loja indisponível',
    text: 'Esta loja está temporariamente fora do ar.',
  },
}

const message = computed(() => {
  const known = MESSAGES[props.error.statusMessage ?? '']
  if (known) return known
  if (props.error.statusCode === 404) {
    return { title: 'Página não encontrada', text: 'O endereço acessado não existe nesta loja. Que tal procurar o produto pela busca ou voltar ao início?' }
  }
  return { title: 'Algo deu errado', text: 'Não foi possível carregar esta página. Tente novamente em instantes.' }
})

const tenant = useTenantStore()
const client = useApiClient()

// An address that matches no page fails before app.vue loads the store, so the
// error page loads it here: the visitor keeps the store identity and menus.
// When the store itself failed to load, its failure is already recorded.
if (!tenant.config && !tenant.failure) {
  await tenant.load(client).catch(() => undefined)
}

useTenantTheme()
const backHome = () => clearError({ redirect: '/' })
useSeoMeta({ title: () => message.value.title, robots: 'noindex,nofollow' })
</script>

<template>
  <StoreLayout v-if="tenant.config" :wide="false">
    <div class="flex flex-col items-center gap-5 py-10 text-center">
      <span class="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
        <UiIcon :name="error.statusCode === 404 ? 'search' : 'activity'" :size="28" />
      </span>
      <p class="text-sm font-semibold uppercase tracking-wider text-muted">Erro {{ error.statusCode }}</p>
      <h1 class="font-display text-4xl text-ink sm:text-5xl">{{ message.title }}</h1>
      <p class="max-w-md text-lg leading-relaxed text-muted">{{ message.text }}</p>
      <button
        type="button"
        class="mt-2 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-control bg-primary px-6 font-semibold text-on-primary hover:bg-primary-strong"
        @click="backHome"
      >
        Voltar ao início
      </button>
    </div>
  </StoreLayout>

  <!-- Without a store there is no identity or menu to show. -->
  <main v-else class="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-4 px-4 py-12 sm:px-6">
    <h1 class="font-display text-4xl text-ink">{{ message.title }}</h1>
    <p class="text-muted">{{ message.text }}</p>
  </main>
</template>
