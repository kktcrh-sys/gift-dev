import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Product } from '@/payload-types'

import { BRAND_NAME } from '@/lib/config'
import { telHref, whatsappHref } from '@/lib/contact'
import { homeFaqs } from '@/lib/demoContent'
import { absoluteUrl } from '@/lib/seo'
import { docPath } from '@/utilities/docPath'

const rupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

const CUSTOMISATION: Record<string, string> = {
  logo: 'logo branding',
  messageCard: 'message card',
  giftWrap: 'gift wrap',
  engraving: 'name engraving',
  customPackaging: 'custom packaging',
  other: 'other options on request',
}

const priceText = (p: Pick<Product, 'priceMode' | 'price'>, gst: string) => {
  if (p.priceMode === 'onRequest' || typeof p.price !== 'number') return 'price on request'
  const amount = `₹${rupees.format(p.price)}`
  return `${p.priceMode === 'startingFrom' ? 'from ' : ''}${amount} (${gst})`
}

/**
 * Plain-text summary of the site for AI assistants and agents (the llms.txt convention).
 * `full` adds every product's details and the FAQs. Built from live public data; sample
 * products are left out so no assistant ever quotes a placeholder price.
 */
export async function buildLlms(full: boolean): Promise<string> {
  const payload = await getPayload({ config: configPromise })
  const now = new Date().toISOString()
  const find = { depth: 0, limit: 1000, pagination: false, overrideAccess: false } as const

  const [settings, products, categories, collections] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.find({
      ...find,
      collection: 'products',
      depth: 1,
      where: { _status: { equals: 'published' } },
      sort: 'name',
    }),
    payload.find({ ...find, collection: 'categories', sort: 'sortOrder' }),
    payload.find({
      ...find,
      collection: 'curated-collections',
      where: {
        and: [
          { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
          { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
        ],
      },
    }),
  ])

  // Placeholder content from `npm run seed` stays out of what assistants read
  const realProducts = products.docs.filter((p) => !p.sku.startsWith('SAMPLE-'))
  const realCollections = collections.docs.filter((c) => !/^sample/i.test(c.description ?? ''))

  const name = settings.siteName || BRAND_NAME
  const gst = settings.gstLabel || 'incl. GST'
  const whatsapp = whatsappHref(settings.whatsappNumber)
  const tel = telHref(settings.phone)
  const lines: string[] = []
  const add = (...l: string[]) => lines.push(...l)

  add(
    `# ${name}`,
    '',
    `> ${name} is a wedding and corporate gifting business in India. Browse the catalogue, shortlist gifts and send one enquiry; the sales team replies with a quote. There is no online checkout or payment. Prices on the site are in Indian rupees (INR), ${gst}.`,
    '',
    '## How to buy',
    '',
    `- Browse gifts by occasion, recipient, budget or category, add the ones you like to the enquiry list and send it at ${absoluteUrl('/enquiry')}.`,
    '- Each product page shows its minimum order quantity, any bulk price tiers, lead time and customisation options (such as logo branding or a message card).',
    '- The sales team confirms the final price and delivery in the quote. Payment is arranged directly with them.',
    '',
    '## Contact',
    '',
  )
  if (settings.phone) add(`- Phone: ${settings.phone}${tel ? ` (${tel})` : ''}`)
  if (settings.email) add(`- Email: ${settings.email}`)
  if (whatsapp) add(`- WhatsApp: ${whatsapp}`)
  if (settings.address) add(`- Address: ${settings.address.replace(/\s*\n\s*/g, ', ')}`)
  add(`- Enquiry form: ${absoluteUrl('/enquiry')}`, '')

  add('## Key pages', '', `- [Home](${absoluteUrl('/')}): categories, collections and new arrivals`)
  add(
    `- [Search the catalogue](${absoluteUrl('/search')}): search by name, occasion, recipient or budget`,
    '',
  )

  if (categories.docs.length) {
    add('## Categories', '')
    for (const c of categories.docs) {
      add(`- [${c.name}](${absoluteUrl(docPath('categories', c.slug))})`)
    }
    add('')
  }

  if (realCollections.length) {
    add('## Collections', '')
    for (const c of realCollections) {
      add(
        `- [${c.title}](${absoluteUrl(docPath('curated-collections', c.slug))})${c.description ? `: ${c.description}` : ''}`,
      )
    }
    add('')
  }

  if (realProducts.length) {
    add('## Products', '')
    for (const p of realProducts) {
      const url = absoluteUrl(docPath('products', p.slug))
      const head = `- [${p.name}](${url})${p.shortDescription ? `: ${p.shortDescription}` : ''}`
      if (!full) {
        add(`${head} Price: ${priceText(p, gst)}.${p.moq ? ` Minimum order: ${p.moq}.` : ''}`)
        continue
      }
      add(head)
      add(`  - SKU: ${p.sku}`, `  - Price: ${priceText(p, gst)}`)
      if (p.moq) add(`  - Minimum order quantity: ${p.moq}`)
      if (p.leadTimeDays) add(`  - Lead time: ${p.leadTimeDays} days`)
      const cats = (p.categories ?? [])
        .map((c) => (typeof c === 'object' ? c.name : null))
        .filter(Boolean)
      if (cats.length) add(`  - Categories: ${cats.join(', ')}`)
      const custom = (p.customisation ?? []).map((c) => CUSTOMISATION[c.option] ?? c.option)
      if (custom.length) add(`  - Customisation: ${custom.join(', ')}`)
      const tiers = [...(p.bulkTiers ?? [])].sort((a, b) => a.minQty - b.minQty)
      if (tiers.length) {
        add(
          `  - Bulk prices: ${tiers.map((t) => `${t.minQty}+ units at ₹${rupees.format(t.pricePerUnit)} each`).join('; ')}`,
        )
      }
    }
    add('')
  }

  if (full) {
    add('## Frequently asked questions', '')
    for (const faq of homeFaqs) add(`- ${faq.question} ${faq.answer}`)
    add('')
  } else {
    add(
      '## Optional',
      '',
      `- [Full catalogue details](${absoluteUrl('/llms-full.txt')}): every product with SKU, minimum order, lead time, customisation and bulk prices, plus FAQs`,
      '',
    )
  }

  return lines.join('\n')
}
