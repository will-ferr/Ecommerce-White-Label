<script setup lang="ts">
import { UiIcon } from '@whitelabel/ui'

const tenant = useTenantStore()
const api = useStoreApi()

const { data } = await useAsyncData('home', async () => {
  const [categories, featured, latest] = await Promise.all([api.categories(), api.products({ featured: true, limit: 8 }), api.products()])
  return { categories: categories.filter((category) => !category.parentId), featured: featured.items, latest }
})

const centered = computed(() => tenant.config?.theme.tokens.layout.header === 'centered')
</script>

<template>
  <StoreLayout>
    <div v-if="tenant.config" class="space-y-[var(--wl-space-section)]">
      <section
        class="relative overflow-hidden rounded-card bg-primary-soft px-6 py-14 sm:px-12 sm:py-20"
        :class="centered ? 'text-center' : ''"
        aria-labelledby="store-title"
      >
        <!-- Two soft circles in the store color give the banner depth without an image. -->
        <div class="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary opacity-[0.07]" aria-hidden="true"></div>
        <div class="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-primary opacity-[0.05]" aria-hidden="true"></div>
        <div class="relative space-y-5" :class="centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'">
          <h1 id="store-title" class="font-display text-4xl leading-tight text-ink sm:text-6xl">{{ tenant.config.store.name }}</h1>
          <p v-if="tenant.config.seo.description" class="text-lg leading-relaxed text-muted" :class="centered ? 'mx-auto max-w-prose' : 'max-w-prose'">
            {{ tenant.config.seo.description }}
          </p>
          <div class="flex flex-wrap gap-3 pt-2" :class="centered ? 'justify-center' : ''">
            <a href="#produtos" class="inline-flex min-h-12 items-center gap-2 rounded-control bg-primary px-6 font-semibold text-on-primary transition-colors hover:bg-primary-strong">
              Ver produtos
              <UiIcon name="arrowRight" :size="18" />
            </a>
            <a
              v-if="data?.featured.length"
              href="#destaques"
              class="inline-flex min-h-12 items-center rounded-control border border-primary bg-surface px-6 font-semibold text-primary transition-colors hover:bg-primary-soft"
            >
              Destaques
            </a>
          </div>
        </div>
      </section>

      <section v-if="data?.categories.length" class="space-y-6" aria-labelledby="categories-title">
        <h2 id="categories-title" class="font-display text-3xl text-ink">Compre por categoria</h2>
        <ul class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <li v-for="category in data.categories" :key="category.id">
            <NuxtLink
              :to="`/c/${category.slug}`"
              class="group flex h-full min-h-24 flex-col justify-between gap-3 rounded-card border border-line bg-surface p-5 transition-shadow hover:shadow-card"
            >
              <span class="font-display text-xl text-ink">{{ category.name }}</span>
              <span class="flex items-center gap-1 text-sm font-semibold text-primary">
                Explorar
                <UiIcon name="arrowRight" :size="16" class="transition-transform group-hover:translate-x-1" />
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section v-if="data?.featured.length" id="destaques" class="scroll-mt-36 space-y-6" aria-labelledby="featured-title">
        <h2 id="featured-title" class="font-display text-3xl text-ink">Destaques</h2>
        <ProductGrid :products="data.featured" />
      </section>

      <section id="produtos" class="scroll-mt-36 space-y-6" aria-labelledby="all-title">
        <h2 id="all-title" class="font-display text-3xl text-ink">Todos os produtos</h2>
        <ProductListing v-if="data" :initial="data.latest.items" :next-cursor="data.latest.nextCursor" />
      </section>
    </div>
  </StoreLayout>
</template>
