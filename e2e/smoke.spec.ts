import { expect, test } from '@playwright/test'

test('portal routes load and navigation works', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Insights' }).click()
  await expect(page.getByRole('heading', { name: 'Operational Risk Overview' })).toBeVisible()

  await page.getByRole('link', { name: 'Patients' }).click()
  await expect(page.getByRole('heading', { name: 'Patient Roster' })).toBeVisible()

  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByRole('heading', { name: 'Portal Settings' })).toBeVisible()
})
