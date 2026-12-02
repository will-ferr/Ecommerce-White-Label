<script setup lang="ts">
import { ApiError, type StoreVariant } from '@whitelabel/api-client'
import { errorMessage } from '@whitelabel/auth'
import { discountPercent, UiAlert, UiButton, UiIcon } from '@whitelabel/ui'

const route = useRoute()
const api = useStoreApi()
const tenant = useTenantStore()
const cart = useCartStore()
const money = useMoney()

const { data: product, error } = await useAsyncData(`product-${route.params.slug}`, () => api.product(String(route.params.slug)))
if (error.value || !product.value) {
  const status = error.value instanceof ApiError ? error.value.status : 404
  throw createError({ statusCode: status === 404 ? 404 : 503, statusMessage: status === 404 ? 'PAGE_NOT_FOUND' : 'UNAVAILABLE', fatal: true })
}

const optionNames = computed(() => Object.keys(product.value?.variants[0]?.options ?? {}).sort())
const selection = reactive<Record<string, string>>({ ...(product.value.variants.find((v) => v.available) ?? product.value.variants[0])?.options })
const valuesOf = (name: string) => [...new Set(product.value?.variants.map((variant) => variant.options[name]).filter(Boolean))] as string[]

const variant = computed<StoreVariant | undefined>(() =>
  product.value?.variants.find((candidate) => optionNames.value.every((name) => candidate.options[name] === selection[name])),
)
// An option value is offered as sold out when no variant with it, combined
// with the other current choices, can be bought.
const isAvailable = (name: string, value: string) =>
  product.value?.variants.some(
    (candidate) => candidate.available && candidate.options[name] === value && optionNames.value.every((other) => other === name || candidate.options[other] === selection[other]),
  ) ?? false
const discount = computed(() => (variant.value ? discountPercent(variant.value.price, variant.value.compareAtPrice) : 0))

// Other products of the same category; the page works without them.
const { data: related } = await useAsyncData(`related-${route.params.slug}`, async () => {
  const category = product.value?.category?.slug
  if (!category) return []
  const page = await api.products({ category, limit: 5 }).catch(() => undefined)
  return (page?.items ?? []).filter((item) => item.id !== product.value?.id).slice(0, 4)
}, { default: () => [] })

const image = ref(0)
const quantity = ref(1)
const step = (delta: number) => {
  quantity.value = Math.min(99, Math.max(1, (Number(quantity.value) || 1) + delta))
}
const added = ref(false)
const failure = ref<string>()
const busy = ref(false)

async function addToCart() {
  if (!variant.value) return
  busy.value = true
  failure.value = undefined
  added.value = false
  try {
    await cart.add(variant.value.id, quantity.value)
    added.value = true
  } catch (cause) {
    failure.value = errorMessage(cause)
  } finally {
    busy.value = false
  }
}

const decimal = (cents: number) => (cents / 100).toFixed(2)

// Structured data lets search engines show price and availability.
const structuredData = computed(() => {
  const current = product.value
  if (!current) return '{}'
  const json = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: current.name,
    description: current.description || undefined,
    brand: current.brand ? { '@type': 'Brand', name: current.brand } : undefined,
    offers: current.variants.map((item) => ({
      '@type': 'Offer',
      sku: item.id,
      price: decimal(item.price),
      priceCurrency: tenant.config?.store.currency,
      availability: item.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    })),
  })
  // Prevents a product text from closing the script element.
  return json.replace(/</g, '\\u003c')
})

useHead({ script: [{ key: 'product-ld', type: 'application/ld+json', innerHTML: structuredData }] })
useSeoMeta({
  title: () => product.value?.seoTitle || product.value?.name,
  description: () => product.value?.seoDescription || product.value?.description.slice(0, 160) || undefined,
  ogType: 'website',
  ogImage: () => product.value?.images[0]?.url,
})
</script>

<template>
  <StoreLayout>
    <div v-if="product" class="space-y-[var(--wl-space-section)]">
      <div class="space-y-6">
        <StoreBreadcrumb :trail="product.category ? [{ label: product.category.name, to: `/c/${product.category.slug}` }, { label: product.name }] : [{ label: product.name }]" />

        <article class="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div class="space-y-3 lg:sticky lg:top-36 lg:self-start">
            <ProductImage :image="product.images[image]" :name="product.name" eager />
            <ul v-if="product.images.length > 1" class="grid grid-cols-5 gap-2" aria-label="Fotos do produto">
              <li v-for="(picture, index) in product.images" :key="picture.url">
                <button
                  type="button"
                  class="block w-full cursor-pointer overflow-hidden rounded-card ring-offset-2 ring-offset-canvas"
                  :class="index === image ? 'ring-2 ring-primary' : 'opacity-80 hover:opacity-100'"
                  :aria-pressed="index === image"
                  :aria-label="`Ver foto ${index + 1}`"
                  @click="image = index"
                >
                  <ProductImage :image="picture" :name="product.name" decorative />
                </button>
              </li>
            </ul>
          </div>

          <div class="space-y-7">
            <div class="space-y-3">
              <p v-if="product.brand" class="text-sm font-semibold uppercase tracking-wider text-muted">{{ product.brand }}</p>
              <h1 class="font-display text-3xl leading-tight text-ink sm:text-5xl">{{ product.name }}</h1>
            </div>

            <div v-if="variant" class="space-y-1">
              <p class="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-ink">
                <span class="text-3xl font-semibold">{{ money(variant.price) }}</span>
                <s v-if="discount" class="text-lg text-muted"><span class="sr-only">De </span>{{ money(variant.compareAtPrice!) }}</s>
                <span v-if="discount" class="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-on-primary">−{{ discount }}%</span>
              </p>
              <p v-if="discount" class="text-sm font-semibold text-success">Você economiza {{ money(variant.compareAtPrice! - variant.price) }}</p>
            </div>

            <fieldset v-for="name in optionNames" :key="name" class="space-y-3">
              <legend class="text-sm text-muted">
                {{ name }}: <span class="font-semibold text-ink">{{ selection[name] }}</span>
              </legend>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="value in valuesOf(name)"
                  :key="value"
                  type="button"
                  class="min-h-11 min-w-14 cursor-pointer rounded-control border px-4 text-sm font-semibold transition-colors"
                  :class="[
                    selection[name] === value ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-ink hover:border-primary',
                    isAvailable(name, value) ? '' : 'border-dashed line-through',
                  ]"
                  :aria-pressed="selection[name] === value"
                  @click="selection[name] = value"
                >
                  {{ value }}<span v-if="!isAvailable(name, value)" class="sr-only"> (esgotado)</span>
                </button>
              </div>
            </fieldset>

            <div v-if="variant?.available" class="flex flex-wrap items-end gap-3">
              <div class="space-y-1.5">
                <label for="quantity" class="block text-sm text-muted">Quantidade</label>
                <div class="flex min-h-12 items-center rounded-control border border-line bg-surface">
                  <button
                    type="button"
                    class="inline-flex size-12 cursor-pointer items-center justify-center text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    :disabled="quantity <= 1"
                    @click="step(-1)"
                  >
                    <UiIcon name="minus" :size="18" /><span class="sr-only">Diminuir quantidade</span>
                  </button>
                  <input
                    id="quantity"
                    v-model.number="quantity"
                    type="number"
                    min="1"
                    max="99"
                    inputmode="numeric"
                    class="w-12 border-0 bg-transparent text-center font-semibold text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    class="inline-flex size-12 cursor-pointer items-center justify-center text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    :disabled="quantity >= 99"
                    @click="step(1)"
                  >
                    <UiIcon name="plus" :size="18" /><span class="sr-only">Aumentar quantidade</span>
                  </button>
                </div>
              </div>
              <UiButton size="lg" class="flex-1 sm:flex-none" :disabled="busy" @click="addToCart">
                <UiIcon name="bag" :size="18" />
                {{ busy ? 'Adicionando…' : 'Adicionar ao carrinho' }}
              </UiButton>
            </div>
            <p v-else class="w-fit rounded-control bg-danger-soft px-4 py-3 font-semibold text-danger">
              {{ variant ? 'Esgotado' : 'Combinação indisponível' }}
            </p>

            <p v-if="added" role="status" class="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-control bg-success-soft px-4 py-3 text-sm font-semibold text-success">
              <UiIcon name="check" :size="18" />
              Produto adicionado.
              <NuxtLink to="/carrinho" class="underline underline-offset-4">Ver carrinho</NuxtLink>
            </p>
            <UiAlert v-if="failure" :title="failure" />

            <p class="flex items-start gap-3 border-y border-line py-4 text-sm text-muted">
              <UiIcon name="truck" class="mt-0.5 text-ink" />
              Frete e prazo calculados pelo CEP na finalização da compra.
            </p>

            <section v-if="product.description" class="space-y-3" aria-labelledby="description-title">
              <h2 id="description-title" class="font-display text-2xl text-ink">Descrição</h2>
              <p class="whitespace-pre-line leading-relaxed text-ink">{{ product.description }}</p>
            </section>
          </div>
        </article>
      </div>

      <section v-if="related.length" class="space-y-6" aria-labelledby="related-title">
        <h2 id="related-title" class="font-display text-3xl text-ink">Você também pode gostar</h2>
        <ProductGrid :products="related" />
      </section>
    </div>
  </StoreLayout>
</template>
