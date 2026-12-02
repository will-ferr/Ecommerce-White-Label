<script setup lang="ts">
import { errorMessage } from '@whitelabel/auth'
import { UiAlert, UiButton, UiIcon, UiSkeleton } from '@whitelabel/ui'

const cart = useCartStore()
const money = useMoney()
const failure = ref<string>()
const checkout = () => navigateTo('/checkout')

useSeoMeta({ title: 'Carrinho', robots: 'noindex,nofollow' })

onMounted(async () => {
  try {
    await cart.load()
  } catch (error) {
    failure.value = errorMessage(error)
  }
})

async function change(action: () => Promise<void>) {
  failure.value = undefined
  try {
    await action()
  } catch (error) {
    failure.value = errorMessage(error)
  }
}
</script>

<template>
  <StoreLayout>
    <div class="space-y-8">
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h1 class="font-display text-4xl text-ink">Carrinho</h1>
        <p v-if="cart.cart?.lines.length" class="text-muted">{{ cart.count }} {{ cart.count === 1 ? 'item' : 'itens' }}</p>
      </div>
      <UiAlert v-if="failure" :title="failure" />
      <UiSkeleton v-if="!cart.cart" class="h-40 w-full" />

      <div v-else-if="cart.cart.lines.length === 0" class="flex flex-col items-center gap-4 rounded-card border border-dashed border-line bg-surface px-6 py-16 text-center">
        <span class="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary"><UiIcon name="bag" :size="26" /></span>
        <div class="space-y-1">
          <p class="font-display text-2xl text-ink">Seu carrinho está vazio</p>
          <p class="text-muted">Que tal dar uma olhada nos produtos?</p>
        </div>
        <NuxtLink to="/" class="inline-flex min-h-12 items-center gap-2 rounded-control bg-primary px-6 font-semibold text-on-primary hover:bg-primary-strong">
          Ver produtos <UiIcon name="arrowRight" :size="18" />
        </NuxtLink>
      </div>

      <div v-else class="grid items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-10">
        <ul class="divide-y divide-line rounded-card border border-line bg-surface">
          <li v-for="line in cart.cart.lines" :key="line.variantId" class="flex gap-4 p-4 sm:p-5">
            <div class="w-20 shrink-0 sm:w-24">
              <ProductImage :image="line.imageUrl ? { url: line.imageUrl, alt: '' } : null" :name="line.productName" decorative />
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div class="min-w-0 space-y-1">
                <NuxtLink v-if="line.productSlug" :to="`/p/${line.productSlug}`" class="font-semibold text-ink underline-offset-4 hover:underline">{{ line.productName }}</NuxtLink>
                <p v-else class="font-semibold text-ink">{{ line.productName }}</p>
                <p v-if="line.label" class="text-sm text-muted">{{ line.label }}</p>
                <p class="text-sm text-muted">{{ money(line.unitPrice) }} cada</p>
                <p v-if="!line.available" class="text-sm font-semibold text-danger">Indisponível na quantidade escolhida</p>
              </div>
              <div class="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <p class="font-semibold text-ink sm:order-first">{{ money(line.total) }}</p>
                <div class="flex items-center gap-2">
                  <label :for="`qty-${line.variantId}`" class="sr-only">Quantidade de {{ line.productName }}</label>
                  <select
                    :id="`qty-${line.variantId}`"
                    :value="line.quantity"
                    class="min-h-11 rounded-control border border-line bg-surface px-3 text-ink"
                    @change="change(() => cart.set(line.variantId, Number(($event.target as HTMLSelectElement).value)))"
                  >
                    <option v-for="n in Math.max(10, line.quantity)" :key="n" :value="n">{{ n }}</option>
                  </select>
                  <button
                    type="button"
                    class="inline-flex min-h-11 cursor-pointer items-center rounded-control px-2 text-sm font-semibold text-muted hover:bg-ink-soft hover:text-danger"
                    @click="change(() => cart.remove(line.variantId))"
                  >
                    Remover<span class="sr-only"> {{ line.productName }}</span>
                  </button>
                </div>
              </div>
            </div>
          </li>
        </ul>

        <aside class="space-y-4 rounded-card border border-line bg-surface p-5 shadow-card lg:sticky lg:top-36" aria-label="Resumo">
          <h2 class="font-display text-2xl text-ink">Resumo</h2>
          <dl class="space-y-2 text-ink">
            <div class="flex justify-between"><dt>Subtotal</dt><dd class="font-semibold">{{ money(cart.cart.subtotal) }}</dd></div>
            <div class="flex justify-between text-sm text-muted"><dt>Frete</dt><dd>Calculado na próxima etapa</dd></div>
          </dl>
          <UiAlert v-if="cart.cart.hasUnavailable" title="Remova os itens indisponíveis para continuar." />
          <UiButton v-else size="lg" class="w-full" @click="checkout">Finalizar compra</UiButton>
          <NuxtLink to="/" class="flex min-h-11 items-center justify-center text-sm font-semibold text-primary underline underline-offset-4">Continuar comprando</NuxtLink>
        </aside>
      </div>
    </div>
  </StoreLayout>
</template>
