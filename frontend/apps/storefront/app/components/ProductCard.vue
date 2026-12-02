<script setup lang="ts">
import type { ProductCard } from '@whitelabel/api-client'
import { discountPercent } from '@whitelabel/ui'

const props = defineProps<{ product: ProductCard }>()

const money = useMoney()
const discount = computed(() => discountPercent(props.product.price, props.product.compareAtPrice))
</script>

<template>
  <article class="group relative flex h-full flex-col">
    <div class="relative overflow-hidden rounded-card">
      <ProductImage :image="product.image" :name="product.name" class="transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
      <div v-if="discount || !product.available" class="absolute left-3 top-3 flex flex-col items-start gap-1.5">
        <span v-if="discount && product.available" class="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-on-primary">−{{ discount }}%</span>
        <span v-if="!product.available" class="rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-ink shadow-card">Esgotado</span>
      </div>
    </div>
    <div class="mt-3 flex flex-1 flex-col gap-1">
      <p v-if="product.brand" class="text-xs font-semibold uppercase tracking-wider text-muted">{{ product.brand }}</p>
      <!-- The link covers the whole card, so the image is clickable too. -->
      <NuxtLink
        :to="`/p/${product.slug}`"
        class="font-semibold leading-snug text-ink underline-offset-4 after:absolute after:inset-0 after:rounded-card group-hover:underline"
      >
        {{ product.name }}
      </NuxtLink>
      <p class="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1 text-ink">
        <span v-if="product.hasPriceRange" class="text-sm text-muted">A partir de</span>
        <span class="font-semibold">{{ money(product.price) }}</span>
        <s v-if="discount" class="text-sm text-muted"><span class="sr-only">De </span>{{ money(product.compareAtPrice!) }}</s>
      </p>
    </div>
  </article>
</template>
