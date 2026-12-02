import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { EDGE, PASSWORD, tenantctl, unique } from './support'

// Public pages of both demo stores: each theme must stay accessible.
const pages = [
  ['Aurora início', `http://aurora.localhost:${EDGE}/`],
  ['Aurora categoria', `http://aurora.localhost:${EDGE}/c/skincare`],
  ['Aurora produto', `http://aurora.localhost:${EDGE}/p/serum-facial-vitamina-c`],
  ['Aurora busca', `http://aurora.localhost:${EDGE}/busca?q=batom`],
  ['Aurora carrinho', `http://aurora.localhost:${EDGE}/carrinho`],
  ['Aurora entrar', `http://aurora.localhost:${EDGE}/entrar`],
  ['Aurora página inexistente', `http://aurora.localhost:${EDGE}/nao-existe`],
  ['Terra início', `http://terra.localhost:${EDGE}/`],
  ['Terra produto', `http://terra.localhost:${EDGE}/p/cafe-especial-torra-media`],
] as const

async function audit(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  return results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)
}

for (const [name, url] of pages) {
  test(`${name} has no WCAG AA violations and fits a phone`, async ({ page }) => {
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(url, { waitUntil: 'networkidle' })
      expect(await audit(page), `largura ${width}`).toEqual([])
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `rolagem horizontal em ${width}px`).toBe(0)
    }
  })
}

test('the mobile menu lists the categories and closes after navigating', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto(`http://aurora.localhost:${EDGE}/`)
  await page.getByRole('button', { name: 'Menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  expect(await audit(page)).toEqual([])
  await menu.getByRole('link', { name: 'Maquiagem' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maquiagem')
  await expect(menu).toBeHidden()
})

test('a product with a former price shows the real discount', async ({ page }) => {
  await page.goto(`http://aurora.localhost:${EDGE}/p/serum-facial-vitamina-c`)
  await page.getByRole('button', { name: '50 ml' }).click()
  // R$ 189,90 instead of R$ 209,90 saves 9.5%, shown rounded down.
  await expect(page.getByText('−9%')).toBeVisible()
  await expect(page.getByText('Você economiza R$ 20,00')).toBeVisible()
})

test('the store panel home and its menus are accessible on desktop and phone', async ({ page }) => {
  const owner = unique('painel')
  await page.goto(tenantctl('staff', 'invite', '--slug', 'aurora', '--email', owner, '--name', 'Dona', '--role', 'owner'))
  await page.getByLabel('Seu nome').fill('Dona do Painel')
  await page.getByLabel('Nova senha', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirme a nova senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Salvar senha' }).click()
  expect(await audit(page)).toEqual([])
  await page.getByLabel('Identificador da loja').fill('aurora')
  await page.getByLabel('E-mail').fill(owner)
  await page.getByLabel('Senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar' }).click()

  // The home summarizes the last 30 days with the same numbers as the report.
  await expect(page.getByRole('heading', { name: 'Últimos 30 dias' })).toBeVisible()
  await expect(page.getByTestId('kpi-Receita')).toHaveText(/R\$/)
  await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Pedidos' })).toBeVisible()
  expect(await audit(page)).toEqual([])

  await page.setViewportSize({ width: 375, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  await page.getByRole('button', { name: 'Menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  expect(await audit(page)).toEqual([])
  await menu.getByRole('link', { name: 'Produtos' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produtos')
  await expect(menu).toBeHidden()
})
