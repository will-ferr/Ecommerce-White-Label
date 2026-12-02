<script setup lang="ts">
defineProps<{ name: string; description?: string }>()

const api = useStoreApi()
const { data: categories } = await useCategories()
// The footer is secondary: if its links fail to load, the page still renders.
const { data: pages } = await useAsyncData('footer-pages', () => api.footerPages().catch(() => []), { default: () => [] })
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-line bg-surface">
    <div class="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr]">
      <div class="space-y-3">
        <p class="font-display text-xl text-ink">{{ name }}</p>
        <p v-if="description" class="max-w-xs text-sm leading-relaxed text-muted">{{ description }}</p>
      </div>

      <nav v-if="categories.length" aria-labelledby="footer-categories">
        <h2 id="footer-categories" class="text-sm font-semibold text-ink">Categorias</h2>
        <ul class="mt-3 space-y-1">
          <li v-for="category in categories" :key="category.id">
            <NuxtLink :to="`/c/${category.slug}`" class="inline-flex min-h-10 items-center text-sm text-muted hover:text-ink hover:underline hover:underline-offset-4">{{ category.name }}</NuxtLink>
          </li>
        </ul>
      </nav>

      <nav v-if="pages.length" aria-labelledby="footer-pages">
        <h2 id="footer-pages" class="text-sm font-semibold text-ink">Institucional</h2>
        <ul class="mt-3 space-y-1">
          <li v-for="page in pages" :key="page.slug">
            <NuxtLink :to="`/paginas/${page.slug}`" class="inline-flex min-h-10 items-center text-sm text-muted hover:text-ink hover:underline hover:underline-offset-4">{{ page.title }}</NuxtLink>
          </li>
        </ul>
      </nav>

      <nav aria-labelledby="footer-account">
        <h2 id="footer-account" class="text-sm font-semibold text-ink">Sua conta</h2>
        <ul class="mt-3 space-y-1">
          <li><NuxtLink to="/conta" class="inline-flex min-h-10 items-center text-sm text-muted hover:text-ink hover:underline hover:underline-offset-4">Pedidos e dados</NuxtLink></li>
          <li><NuxtLink to="/carrinho" class="inline-flex min-h-10 items-center text-sm text-muted hover:text-ink hover:underline hover:underline-offset-4">Carrinho de compras</NuxtLink></li>
        </ul>
      </nav>
    </div>
    <div class="border-t border-line">
      <p class="mx-auto max-w-6xl px-4 py-5 text-xs text-muted sm:px-6">© {{ year }} {{ name }}</p>
    </div>
  </footer>
</template>
