<script setup lang="ts">
import type { ProductCard } from '@whitelabel/api-client'
import { UiButton, UiIcon } from '@whitelabel/ui'

const props = defineProps<{ initial: ProductCard[]; nextCursor?: string; category?: string; search?: string }>()

const products = ref<ProductCard[]>([...props.initial])
const cursor = ref(props.nextCursor)
const loading = ref(false)
const failed = ref(false)

watch(
  () => props.initial,
  (value) => {
    products.value = [...value]
    cursor.value = props.nextCursor
  },
)

async function loadMore() {
  loading.value = true
  failed.value = false
  try {
    const page = await useStoreApi().products({ category: props.category, q: props.search, cursor: cursor.value })
    products.value.push(...page.items)
    cursor.value = page.nextCursor
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="space-y-10">
    <div v-if="products.length === 0" class="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
      <span class="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary"><UiIcon name="package" :size="22" /></span>
      <p class="text-muted">Nenhum produto encontrado.</p>
    </div>
    <ProductGrid v-else :products="products" />
    <p v-if="failed" role="alert" class="text-center text-sm text-danger">Não foi possível carregar mais produtos. Tente novamente.</p>
    <div v-if="cursor" class="flex justify-center">
      <UiButton variant="secondary" size="lg" :disabled="loading" @click="loadMore">{{ loading ? 'Carregando…' : 'Ver mais produtos' }}</UiButton>
    </div>
  </div>
</template>
