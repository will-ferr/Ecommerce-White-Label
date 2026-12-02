import { describe, expect, it } from 'vitest'

import { navSections } from './nav'

describe('navSections', () => {
  const items = [
    { to: '/', label: 'Início' },
    { to: '/pedidos', label: 'Pedidos', group: 'Vendas', permission: 'orders:read' },
    { to: '/produtos', label: 'Produtos', group: 'Catálogo', permission: 'catalog:read' },
    { to: '/cupons', label: 'Cupons', group: 'Vendas', permission: 'promotions:manage' },
    { to: '/seguranca', label: 'Segurança', group: 'Conta' },
  ]

  it('groups links in declaration order', () => {
    const sections = navSections(items, () => true)
    expect(sections.map((section) => section.title)).toEqual([undefined, 'Vendas', 'Catálogo', 'Conta'])
    expect(sections[1]!.items.map((item) => item.label)).toEqual(['Pedidos', 'Cupons'])
  })

  it('drops links and empty sections without permission', () => {
    const sections = navSections(items, (permission) => permission === 'orders:read')
    expect(sections.map((section) => section.title)).toEqual([undefined, 'Vendas', 'Conta'])
    expect(sections[1]!.items.map((item) => item.label)).toEqual(['Pedidos'])
  })
})
