<script setup lang="ts">
import { ORDER_STEPS, orderStep, UiIcon } from '@whitelabel/ui'

const props = defineProps<{ status: string }>()

// Short names keep the five steps readable on a phone.
const LABELS: Record<(typeof ORDER_STEPS)[number], string> = {
  pending_payment: 'Pedido feito',
  paid: 'Pago',
  processing: 'Em separação',
  shipped: 'Enviado',
  delivered: 'Entregue',
}

const current = computed(() => orderStep(props.status))
</script>

<template>
  <ol v-if="current >= 0" class="grid grid-cols-5" aria-label="Andamento do pedido">
    <li v-for="(step, index) in ORDER_STEPS" :key="step" class="relative flex flex-col items-center gap-2 text-center">
      <!-- Line joining this step to the previous one. -->
      <span
        v-if="index > 0"
        class="absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2"
        :class="index <= current ? 'bg-primary' : 'bg-line'"
        aria-hidden="true"
      ></span>
      <span
        class="relative flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold"
        :class="index < current ? 'border-primary bg-primary text-on-primary' : index === current ? 'border-primary bg-surface text-primary' : 'border-line bg-surface text-muted'"
        aria-hidden="true"
      >
        <UiIcon v-if="index < current" name="check" :size="16" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="text-xs leading-tight sm:text-sm" :class="index <= current ? 'font-semibold text-ink' : 'text-muted'">
        {{ LABELS[step] }}
        <span class="sr-only">{{ index < current ? '(concluído)' : index === current ? '(etapa atual)' : '(pendente)' }}</span>
      </span>
    </li>
  </ol>
</template>
