import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const addButton = (page: Page) => page.getByRole('button', { name: 'Add my check-in', exact: true })

async function addCheckIn(page: Page, name: string) {
  await addButton(page).click()
  const dialog = page.getByRole('dialog', { name: 'Add my check-in' })
  await dialog.getByLabel('Your name').fill(name)
  await dialog.getByLabel('What did you do?').fill('Wrote the smoke test')
  await dialog.getByLabel("What's next?").fill('Ship it')
  await dialog.getByRole('radio').nth(3).click()
  await dialog.getByRole('button', { name: 'Add my check-in' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('main').getByText(name)).toBeVisible()
}

async function expectNoSevere(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
}

test('first run lands on the seeded board with a blocker first', async ({ page }) => {
  await page.goto('/')
  await expect(addButton(page)).toHaveCount(1)
  await expect(page.getByRole('main').getByRole('listitem').first()).toContainText(/blocked/i)
})

test('adding a check-in shows it on the board', async ({ page }) => {
  await page.goto('/')
  await addCheckIn(page, 'Zed Tester')
})

test('reduced motion still allows adding a check-in', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:4173' })
  const page = await context.newPage()
  await page.goto('/')
  await addCheckIn(page, 'Rhea Calm')
  await context.close()
})

test('marking a blocker as helped shows who is helping', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'I can help' }).first().click()
  await page.getByLabel('Your name').fill('Sam')
  await page.getByRole('button', { name: 'Help', exact: true }).click()
  await expect(page.getByText('Sam is helping')).toBeVisible()
})

test('standup mode navigates, shows a timer and restores focus', async ({ page }) => {
  await page.goto('/')
  await expectNoSevere(page)
  const open = page.getByRole('button', { name: 'Standup mode' })
  await open.click()
  const dialog = page.getByRole('dialog', { name: 'Standup mode' })
  await expect(dialog.getByText(/^Person 1 of \d+$/)).toBeVisible()
  await expect(dialog.getByText(/\d+:\d{2}/)).toBeVisible()
  // Let the slide-in finish so axe measures settled colors, not a mid-fade blend.
  const slide = dialog.getByRole('heading', { level: 2 }).locator('..')
  await expect.poll(() => slide.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  await expectNoSevere(page)
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByText(/^Person 2 of \d+$/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
})

test('history filters by person', async ({ page }) => {
  await page.goto('/history')
  const group = page.getByRole('group', { name: 'Filter by person' })
  await group.getByRole('button', { name: 'Maya Okafor' }).click()
  await expect(group.getByRole('button', { name: 'Maya Okafor' })).toHaveAttribute('aria-pressed', 'true')
  const rows = page.getByRole('main').getByRole('listitem')
  await expect(rows.filter({ hasText: 'Daniel Reyes' })).toHaveCount(0)
  await expect(rows.filter({ hasText: 'Maya Okafor' }).first()).toBeVisible()
})

test('unknown paths show the 404 with a way home', async ({ page }) => {
  await page.goto('/nope')
  await expect(page.getByRole('heading', { name: /couldn't find that page/i })).toBeVisible()
  await page.getByRole('button', { name: "Back to today's board" }).click()
  await expect(addButton(page)).toBeVisible()
})
