import { test, expect } from '@playwright/test'

import { BRAND_NAME } from '../../src/lib/config'

test.describe('Frontend', () => {
  test('can load homepage', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(new RegExp(BRAND_NAME))
    await expect(page.locator('h1').first()).toBeVisible()
  })
})
