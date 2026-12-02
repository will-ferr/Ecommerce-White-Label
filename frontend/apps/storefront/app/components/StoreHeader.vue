<script setup lang="ts">
import { safeAssetUrl } from '@whitelabel/theme'
import { UiIcon } from '@whitelabel/ui'

const props = defineProps<{ name: string; logoUrl: string; layout: 'classic' | 'centered' }>()

const logo = computed(() => safeAssetUrl(props.logoUrl))
const auth = useStoreAuth()
const cart = useCartStore()
const route = useRoute()
const { data: categories } = await useCategories()
const searchId = useId()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const menu = ref<HTMLDialogElement>()

const centered = computed(() => props.layout === 'centered')
const accountLabel = computed(() => (auth.isAuthenticated ? 'Minha conta' : 'Entrar'))
const currentCategory = computed(() => (route.path.startsWith('/c/') ? String(route.params.slug) : ''))

watch(() => route.query.q, (value) => {
  query.value = typeof value === 'string' ? value : ''
})
// Any navigation from the menu closes it.
watch(() => route.fullPath, () => menu.value?.close())

async function search() {
  const text = query.value.trim()
  if (text) await navigateTo({ path: '/busca', query: { q: text } })
}

// A click on the backdrop lands on the dialog itself, outside its panel.
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === menu.value) menu.value?.close()
}
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
    <div
      class="relative mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6"
      :class="centered ? 'sm:justify-center' : 'sm:justify-start'"
    >
      <button
        v-if="categories.length"
        type="button"
        class="-ml-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-control text-ink hover:bg-ink-soft sm:absolute sm:left-4 md:hidden"
        aria-haspopup="dialog"
        @click="menu?.showModal()"
      >
        <UiIcon name="menu" :size="22" />
        <span class="sr-only">Menu</span>
      </button>

      <NuxtLink to="/" class="min-w-0 truncate font-display text-xl text-ink sm:max-w-[50%] sm:text-2xl">
        <img v-if="logo" :src="logo" :alt="name" class="h-10 w-auto" />
        <span v-else>{{ name }}</span>
      </NuxtLink>

      <nav aria-label="Conta e carrinho" class="flex shrink-0 items-center gap-1 sm:absolute sm:right-4">
        <NuxtLink
          :to="auth.isAuthenticated ? '/conta' : '/entrar'"
          class="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control px-2 text-sm font-semibold text-ink hover:bg-ink-soft"
        >
          <UiIcon name="user" />
          <span class="sr-only sm:not-sr-only">{{ accountLabel }}</span>
        </NuxtLink>
        <NuxtLink to="/carrinho" class="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control px-2 text-sm font-semibold text-ink hover:bg-ink-soft">
          <UiIcon name="bag" />
          <span class="sr-only sm:not-sr-only">Carrinho</span>
          <span
            class="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-primary px-1.5 text-center text-xs leading-5 text-on-primary sm:static"
            data-testid="cart-count"
          >
            <span class="sr-only">com </span>{{ cart.count }}<span class="sr-only"> itens</span>
          </span>
        </NuxtLink>
      </nav>
    </div>

    <div class="mx-auto flex max-w-6xl items-center gap-6 px-4 pb-3 sm:px-6">
      <nav v-if="categories.length" aria-label="Navegação principal" class="hidden min-w-0 md:block">
        <ul class="flex flex-wrap gap-1">
          <li v-for="category in categories" :key="category.id">
            <NuxtLink
              :to="`/c/${category.slug}`"
              class="inline-flex min-h-10 items-center rounded-control px-3 text-sm font-semibold hover:bg-ink-soft"
              :class="category.slug === currentCategory ? 'bg-primary-soft text-primary' : 'text-ink'"
              :aria-current="category.slug === currentCategory ? 'page' : undefined"
            >
              {{ category.name }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <form role="search" action="/busca" method="get" class="relative w-full md:ml-auto md:max-w-xs" @submit.prevent="search">
        <label :for="searchId" class="sr-only">Buscar produtos</label>
        <input
          :id="searchId" v-model="query" name="q" type="search" maxlength="100" placeholder="Buscar produtos"
          class="block min-h-11 w-full min-w-0 rounded-control border border-line bg-ink-soft pl-4 pr-12 text-ink placeholder:text-muted focus:border-primary focus:bg-surface"
        />
        <button type="submit" class="absolute inset-y-0 right-0 inline-flex w-11 cursor-pointer items-center justify-center rounded-control text-ink hover:text-primary">
          <UiIcon name="search" />
          <span class="sr-only">Buscar</span>
        </button>
      </form>
    </div>

    <dialog
      v-if="categories.length"
      ref="menu"
      aria-label="Menu"
      class="m-0 h-dvh max-h-none w-80 max-w-[85vw] bg-surface p-0 text-ink shadow-card backdrop:bg-black/40"
      @click="closeOnBackdrop"
    >
      <div class="flex h-full flex-col">
        <div class="flex items-center justify-between border-b border-line px-4 py-3">
          <p class="truncate font-display text-lg">{{ name }}</p>
          <button type="button" class="inline-flex size-11 cursor-pointer items-center justify-center rounded-control hover:bg-ink-soft" @click="menu?.close()">
            <UiIcon name="close" />
            <span class="sr-only">Fechar menu</span>
          </button>
        </div>
        <nav aria-label="Categorias no menu" class="flex-1 overflow-y-auto px-2 py-3">
          <ul>
            <li>
              <NuxtLink to="/" class="flex min-h-12 items-center rounded-control px-3 font-semibold hover:bg-ink-soft">Início</NuxtLink>
            </li>
            <li v-for="category in categories" :key="category.id">
              <NuxtLink
                :to="`/c/${category.slug}`"
                class="flex min-h-12 items-center justify-between rounded-control px-3 font-semibold hover:bg-ink-soft"
                :class="category.slug === currentCategory ? 'bg-primary-soft text-primary' : ''"
                :aria-current="category.slug === currentCategory ? 'page' : undefined"
              >
                {{ category.name }}
                <UiIcon name="chevronRight" :size="18" />
              </NuxtLink>
            </li>
          </ul>
        </nav>
        <div class="space-y-1 border-t border-line px-2 py-3">
          <NuxtLink :to="auth.isAuthenticated ? '/conta' : '/entrar'" class="flex min-h-12 items-center gap-3 rounded-control px-3 font-semibold hover:bg-ink-soft">
            <UiIcon name="user" />{{ accountLabel }}
          </NuxtLink>
        </div>
      </div>
    </dialog>
  </header>
</template>
