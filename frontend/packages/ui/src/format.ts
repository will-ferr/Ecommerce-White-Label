/** Formats an amount kept in cents, such as 4990 as R$ 49,90. */
export function formatMoney(cents: number, currency = 'BRL', locale = 'pt-BR'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}

/** Reads a price typed by a person, such as "49,90" or "1.299,00", into cents. */
export function parseMoney(text: string): number | null {
  const cleaned = text.replace(/[^\d,.-]/g, '').trim()
  if (!cleaned) return null
  const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
  return Math.round(Number(normalized) * 100)
}

/** Shows cents as an editable price, such as 4990 as "49,90". */
export function centsToInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return ''
  return (cents / 100).toFixed(2).replace('.', ',')
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending_payment: 'Aguardando pagamento',
  paid: 'Pago',
  processing: 'Em separação',
  shipped: 'Enviado',
  delivery_failed: 'Falha na entrega',
  delivered: 'Entregue',
  completed: 'Concluído',
  canceled: 'Cancelado',
}

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status] ?? status
}

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'pendente',
  captured: 'aprovado',
  failed: 'recusado',
  canceled: 'cancelado',
  refund_pending: 'estorno em andamento',
  refunded: 'estornado',
}

export function paymentStatusLabel(status: string): string {
  return PAYMENT_STATUS_LABELS[status] ?? status
}

export function orderStatusTone(status: string): 'success' | 'warning' | 'danger' {
  if (status === 'canceled' || status === 'delivery_failed') return 'danger'
  if (status === 'pending_payment') return 'warning'
  return 'success'
}

export const STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR',
  'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]

/**
 * Percentage saved against the former price, rounded down so the store never
 * promises more than the real discount. Returns 0 when there is no discount.
 */
export function discountPercent(price: number, compareAtPrice: number | null | undefined): number {
  if (!compareAtPrice || compareAtPrice <= price || price < 0) return 0
  return Math.floor(((compareAtPrice - price) / compareAtPrice) * 100)
}

/** The steps a buyer follows on the order page, in order. */
export const ORDER_STEPS = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered'] as const

/**
 * Position of an order in ORDER_STEPS. A completed order counts as delivered;
 * canceled orders and failed deliveries have no position and return -1.
 */
export function orderStep(status: string): number {
  if (status === 'completed') return ORDER_STEPS.indexOf('delivered')
  return ORDER_STEPS.indexOf(status as (typeof ORDER_STEPS)[number])
}

/**
 * SVG polyline points for a small trend line. Values are spread across the
 * width; the highest one touches the top, and zero sits on the bottom edge.
 */
export function sparklinePoints(values: number[], width: number, height: number): string {
  if (values.length === 0) return ''
  const peak = Math.max(...values, 0)
  const step = values.length > 1 ? width / (values.length - 1) : 0
  return values
    .map((value, index) => {
      const x = values.length > 1 ? index * step : width / 2
      const y = peak > 0 ? height - (Math.max(0, value) / peak) * height : height
      return `${Number(x.toFixed(2))},${Number(y.toFixed(2))}`
    })
    .join(' ')
}
