<script setup lang="ts">
import type { Order, SalesReport } from '@whitelabel/api-client'
import { errorMessage } from '@whitelabel/auth'
import { useAuth } from '@whitelabel/panel-shell'
import { orderStatusLabel, orderStatusTone, sparklinePoints, UiAlert, UiBadge, UiIcon, UiSkeleton } from '@whitelabel/ui'
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'

import { formatDate, money, useCommerce, useManagement } from '../commerce'

const auth = useAuth()
const management = useManagement()
const commerce = useCommerce()

const canReports = auth.can('reports:read')
const canOrders = auth.can('orders:read')

const report = ref<SalesReport>()
const latest = ref<Order[]>()
const toPack = ref<{ count: number; more: boolean }>()
const failure = ref<string>()

// Each block loads on its own: one failing does not hide the others.
onMounted(async () => {
  const tasks: Promise<unknown>[] = []
  if (canReports) tasks.push(management.salesReport().then((value) => (report.value = value)))
  if (canOrders) {
    tasks.push(commerce.orders().then((page) => (latest.value = page.items.slice(0, 5))))
    tasks.push(commerce.orders({ status: 'paid' }).then((page) => (toPack.value = { count: page.items.length, more: Boolean(page.nextCursor) })))
  }
  const results = await Promise.allSettled(tasks)
  const rejected = results.find((result) => result.status === 'rejected')
  if (rejected) failure.value = errorMessage(rejected.reason)
})

const trend = computed(() => sparklinePoints(report.value?.days.map((day) => day.revenue) ?? [], 240, 48))
const kpis = computed(() => {
  const r = report.value
  if (!r) return []
  return [
    { label: 'Receita', value: money(r.revenue), icon: 'chart' as const },
    { label: 'Pedidos pagos', value: String(r.paidOrders), icon: 'package' as const },
    { label: 'Ticket médio', value: money(r.averageTicket), icon: 'tag' as const },
    { label: 'Cancelados', value: String(r.canceledOrders), icon: 'close' as const },
  ]
})
</script>

<template>
  <div v-if="canReports || canOrders" class="space-y-6">
    <UiAlert v-if="failure" :title="failure" />

    <section v-if="canReports" aria-labelledby="kpi-title" class="space-y-3">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="kpi-title" class="text-lg font-semibold text-ink">Últimos 30 dias</h2>
        <RouterLink to="/relatorios" aria-describedby="kpi-title" class="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
          Ver tudo <UiIcon name="arrowRight" :size="16" />
        </RouterLink>
      </div>
      <UiSkeleton v-if="!report && !failure" class="h-28 w-full" />
      <dl v-else-if="report" class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div v-for="kpi in kpis" :key="kpi.label" class="rounded-card border border-line bg-surface p-4 sm:p-5">
          <dt class="flex items-center gap-2 text-sm text-muted"><UiIcon :name="kpi.icon" :size="16" />{{ kpi.label }}</dt>
          <dd class="mt-2 text-2xl font-semibold tracking-tight text-ink" :data-testid="`kpi-${kpi.label}`">{{ kpi.value }}</dd>
        </div>
      </dl>
      <div v-if="report" class="rounded-card border border-line bg-surface p-4 sm:p-5">
        <p class="text-sm text-muted">Receita por dia</p>
        <!-- Shape only: the values are in the report table. -->
        <p v-if="report.revenue === 0" class="mt-2 text-sm text-ink">Nenhuma venda paga no período.</p>
        <svg v-else viewBox="-2 -2 244 52" preserveAspectRatio="none" class="mt-3 h-16 w-full text-primary" aria-hidden="true">
          <polyline :points="trend" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
        </svg>
      </div>
    </section>

    <section v-if="canOrders" aria-labelledby="orders-title" class="space-y-3">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="orders-title" class="text-lg font-semibold text-ink">Pedidos</h2>
        <RouterLink to="/pedidos" aria-describedby="orders-title" class="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
          Ver tudo <UiIcon name="arrowRight" :size="16" />
        </RouterLink>
      </div>

      <RouterLink
        v-if="toPack && toPack.count > 0"
        :to="{ path: '/pedidos', query: { status: 'paid' } }"
        class="flex items-center gap-4 rounded-card border border-primary bg-primary-soft p-4 text-ink"
      >
        <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"><UiIcon name="package" /></span>
        <span class="flex-1">
          <strong>{{ toPack.count }}{{ toPack.more ? '+' : '' }} {{ toPack.count === 1 && !toPack.more ? 'pago aguardando' : 'pagos aguardando' }} separação</strong>
          <span class="block text-sm text-muted">Comece pelos mais antigos.</span>
        </span>
        <UiIcon name="chevronRight" />
      </RouterLink>

      <UiSkeleton v-if="!latest && !failure" class="h-40 w-full" />
      <div v-else-if="latest" class="overflow-hidden rounded-card border border-line bg-surface">
        <p v-if="latest.length === 0" class="p-5 text-muted">Nenhum pedido ainda.</p>
        <ul v-else class="divide-y divide-line">
          <li v-for="order in latest" :key="order.id">
            <RouterLink :to="`/pedidos/${order.id}`" class="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-ink-soft sm:px-5">
              <span class="w-full font-semibold text-ink sm:w-28">Nº {{ order.number }}</span>
              <span class="min-w-0 flex-1 truncate text-sm text-muted">{{ order.customerName }} · {{ formatDate(order.createdAt) }}</span>
              <UiBadge :tone="orderStatusTone(order.status)">{{ orderStatusLabel(order.status) }}</UiBadge>
              <span class="w-24 text-right font-semibold text-ink">{{ money(order.total) }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
