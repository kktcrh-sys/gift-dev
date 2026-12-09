// Makes the link-preview image (WhatsApp, LinkedIn, X…) from a screenshot of the home page.
// Run: node scripts/og-screenshot.mjs [url]   (default: the live shop; e.g. http://localhost:3000 for a local run)
// Uses the Chrome installed on this machine, so no Playwright browser download is needed.
// Retake it after design or hero-photo changes, then redeploy the shop.
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const url = process.argv[2] || 'https://www.tishyahouse.com/'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  // 1200×630 is the size every platform expects; shot at 2x and scaled down for crisp text
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  // Hide anything that isn't the page itself (the cookie bar, if analytics is on)
  await page.addStyleTag({ content: '[aria-label="Cookie choice"]{display:none!important}' })
  await page.waitForTimeout(1500)
  const shot = await page.screenshot()
  await sharp(shot)
    .resize(1200, 630)
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile('public/og-image.jpg')
  console.log(`public/og-image.jpg updated from ${url}`)
} finally {
  await browser.close()
}
