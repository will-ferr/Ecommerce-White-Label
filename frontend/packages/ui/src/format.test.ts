import { describe, expect, it } from 'vitest'

import { centsToInput, discountPercent, formatMoney, ORDER_STEPS, orderStatusLabel, orderStep, parseMoney, paymentStatusLabel, sparklinePoints } from './format'

describe('money', () => {
  it('formats cents as Brazilian currency', () => {
    expect(formatMoney(4990).replace(/\s/g, ' ')).toBe('R$ 49,90')
    expect(formatMoney(129900).replace(/\s/g, ' ')).toBe('R$ 1.299,00')
  })

  it.each([
    ['49,90', 4990],
    ['1.299,00', 129900],
    ['R$ 10', 1000],
    ['0,5', 50],
    ['12.5', 1250],
  ])('reads %s as %d cents', (text, cents) => {
    expect(parseMoney(text)).toBe(cents)
  })

  it.each(['', 'abc', '1,234,5', '-10', '10,999'])('refuses %s', (text) => {
    expect(parseMoney(text)).toBeNull()
  })

  it('round trips through the input format', () => {
    expect(parseMoney(centsToInput(4990))).toBe(4990)
    expect(centsToInput(null)).toBe('')
  })
})

describe('orderStatusLabel', () => {
  it('translates statuses and keeps unknown ones', () => {
    expect(orderStatusLabel('pending_payment')).toBe('Aguardando pagamento')
    expect(orderStatusLabel('unknown')).toBe('unknown')
  })
})

describe('paymentStatusLabel', () => {
  it('translates payment statuses', () => {
    expect(paymentStatusLabel('captured')).toBe('aprovado')
    expect(paymentStatusLabel('refunded')).toBe('estornado')
  })
})

describe('discountPercent', () => {
  it.each([
    [18990, 20990, 9],
    [4990, 9990, 50],
    [6990, 6990, 0],
    [7990, 6990, 0],
    [4990, null, 0],
    [4990, undefined, 0],
    [0, 1000, 100],
  ])('price %d against %s saves %d%%', (price, compareAt, expected) => {
    expect(discountPercent(price, compareAt)).toBe(expected)
  })
})

describe('orderStep', () => {
  it('follows the order flow', () => {
    expect(ORDER_STEPS.map(orderStep)).toEqual([0, 1, 2, 3, 4])
    expect(orderStep('completed')).toBe(4)
  })

  it('has no step for interrupted orders', () => {
    expect(orderStep('canceled')).toBe(-1)
    expect(orderStep('delivery_failed')).toBe(-1)
    expect(orderStep('unknown')).toBe(-1)
  })
})

describe('sparklinePoints', () => {
  it('spreads values across the box with the peak on top', () => {
    expect(sparklinePoints([0, 50, 100], 100, 20)).toBe('0,20 50,10 100,0')
  })

  it('keeps a flat line on the bottom when nothing sold', () => {
    expect(sparklinePoints([0, 0], 10, 8)).toBe('0,8 10,8')
  })

  it('handles one point and no points', () => {
    expect(sparklinePoints([5], 10, 8)).toBe('5,0')
    expect(sparklinePoints([], 10, 8)).toBe('')
  })
})
