/**
 * Fills a brand-new site with a starter catalogue: categories, occasions, recipient filters,
 * ~25 products and three featured collections. It runs once, during the build (see "vercel-build"
 * in package.json), and never again, so anything you edit or delete afterwards stays that way.
 *
 * - No photos: products show a friendly illustrated placeholder until you add real pictures.
 * - No prices or minimum orders: every product is "Price on request". Add them in the admin.
 * - Contents and descriptions are suggestions. Edit them to match what you can really supply.
 *
 * It never fails the build: any problem is logged and the site deploys anyway.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const KEY = 'curation:v1'
const ctx = () => ({ disableRevalidate: true })

type Doc = { id: number }
type Payload = Awaited<ReturnType<typeof getPayload>>

const text = (value: string) => ({
  type: 'text',
  text: value,
  format: 0,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const paragraph = (value: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  children: [text(value)],
})
const richText = (...paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: paragraphs.map(paragraph),
  },
})

const categories = [
  'Gift hampers',
  'Dry fruits & sweets',
  'Corporate gifting',
  'Home & décor',
  'Wellness & self-care',
  'Wedding favours',
]
const occasions = [
  'Diwali',
  'Weddings',
  'Work anniversaries',
  'Birthdays',
  'Housewarming',
  'Raksha Bandhan',
]
const recipients = ['Employees', 'Clients', 'Family', 'Partners', 'Friends']

type Seed = {
  sku: string
  name: string
  blurb: string
  cat: string
  occ: string[]
  rec: string[]
  inside: string
}
const products: Seed[] = [
  // Gift hampers
  { sku: 'TH-HMP-01', name: 'Diwali Celebration Hamper', cat: 'Gift hampers', occ: ['Diwali'], rec: ['Family', 'Clients', 'Employees'],
    blurb: 'Dry fruits, sweets, a decorative diya and festive treats, packed in a gift-ready box.',
    inside: 'dry fruits, assorted sweets, a decorative diya and a few festive treats' },
  { sku: 'TH-HMP-02', name: 'Festive Feast Hamper', cat: 'Gift hampers', occ: ['Diwali', 'Raksha Bandhan'], rec: ['Family', 'Friends'],
    blurb: 'A generous spread of mithai, namkeen and chocolates to share with the whole family.',
    inside: 'mithai, namkeen, chocolates and a festive greeting card' },
  { sku: 'TH-HMP-03', name: 'Royal Heritage Hamper', cat: 'Gift hampers', occ: ['Diwali', 'Weddings'], rec: ['Clients', 'Partners'],
    blurb: 'Premium nuts, artisan sweets and a keepsake box that feels like a special occasion.',
    inside: 'premium nuts, artisan sweets and a keepsake presentation box' },
  { sku: 'TH-HMP-04', name: 'Little Joys Hamper', cat: 'Gift hampers', occ: ['Diwali', 'Raksha Bandhan'], rec: ['Employees', 'Friends'],
    blurb: 'A smaller, budget-friendly box of sweets and snacks, ideal for teams and large lists.',
    inside: 'a small selection of sweets and snacks in a neat gift box' },
  { sku: 'TH-HMP-05', name: 'Birthday Surprise Box', cat: 'Gift hampers', occ: ['Birthdays'], rec: ['Friends', 'Family', 'Employees'],
    blurb: 'Treats, a handwritten-style card and a small keepsake to make a birthday feel personal.',
    inside: 'treats, a message card and a small keepsake' },
  // Dry fruits & sweets
  { sku: 'TH-DFS-01', name: 'Premium Dry Fruit Box', cat: 'Dry fruits & sweets', occ: ['Diwali', 'Weddings', 'Housewarming'], rec: ['Clients', 'Family', 'Partners'],
    blurb: 'Almonds, cashews, pistachios and raisins in a divided gift box.',
    inside: 'almonds, cashews, pistachios and raisins in a divided box' },
  { sku: 'TH-DFS-02', name: 'Mithai Gift Box', cat: 'Dry fruits & sweets', occ: ['Diwali', 'Raksha Bandhan', 'Birthdays'], rec: ['Family', 'Friends', 'Employees'],
    blurb: 'A classic assortment of traditional sweets, boxed beautifully.',
    inside: 'an assortment of traditional sweets' },
  { sku: 'TH-DFS-03', name: 'Roasted Nuts & Berries Tray', cat: 'Dry fruits & sweets', occ: ['Diwali', 'Work anniversaries'], rec: ['Clients', 'Employees'],
    blurb: 'Lightly roasted nuts and dried berries, a healthy gift that suits every taste.',
    inside: 'roasted nuts and dried berries' },
  { sku: 'TH-DFS-04', name: 'Chocolate & Cookie Box', cat: 'Dry fruits & sweets', occ: ['Birthdays', 'Work anniversaries'], rec: ['Friends', 'Employees', 'Family'],
    blurb: 'Chocolates and cookies for anyone with a sweet tooth.',
    inside: 'chocolates and cookies' },
  // Corporate gifting
  { sku: 'TH-COR-01', name: 'New Joiner Welcome Kit', cat: 'Corporate gifting', occ: ['Work anniversaries'], rec: ['Employees'],
    blurb: 'A warm first-day kit with a notebook, pen and everyday essentials, ready for your logo.',
    inside: 'a notebook, pen and a few everyday essentials' },
  { sku: 'TH-COR-02', name: 'Executive Desk Set', cat: 'Corporate gifting', occ: ['Work anniversaries'], rec: ['Clients', 'Partners'],
    blurb: 'A tidy desk organiser with a notebook and pen, for clients and senior colleagues.',
    inside: 'a desk organiser, notebook and pen' },
  { sku: 'TH-COR-03', name: 'Appreciation Box', cat: 'Corporate gifting', occ: ['Work anniversaries', 'Diwali'], rec: ['Employees', 'Clients'],
    blurb: 'A thank-you box with a personal message card, snacks and a small keepsake.',
    inside: 'a personal message card, snacks and a small keepsake' },
  { sku: 'TH-COR-04', name: 'Stationery Gift Set', cat: 'Corporate gifting', occ: ['Work anniversaries'], rec: ['Employees', 'Clients'],
    blurb: 'A notebook, pen and card holder in a neat box, simple to brand and easy to send in bulk.',
    inside: 'a notebook, pen and card holder' },
  // Home & décor
  { sku: 'TH-HOM-01', name: 'Brass Diya Set', cat: 'Home & décor', occ: ['Diwali', 'Housewarming'], rec: ['Family', 'Clients'],
    blurb: 'A set of decorative brass diyas with gift wrap, for festive evenings.',
    inside: 'a set of brass diyas, gift-wrapped' },
  { sku: 'TH-HOM-02', name: 'Scented Candle Trio', cat: 'Home & décor', occ: ['Housewarming', 'Birthdays', 'Diwali'], rec: ['Friends', 'Family', 'Partners'],
    blurb: 'Three hand-poured style candles in calming fragrances, boxed as a gift.',
    inside: 'three scented candles in a gift box' },
  { sku: 'TH-HOM-03', name: 'Festive Door Toran', cat: 'Home & décor', occ: ['Diwali', 'Housewarming', 'Weddings'], rec: ['Family', 'Clients'],
    blurb: 'A bright handcrafted-style toran to welcome guests at the door.',
    inside: 'a festive toran for the doorway' },
  { sku: 'TH-HOM-04', name: 'Mini Planter Gift Set', cat: 'Home & décor', occ: ['Housewarming', 'Birthdays'], rec: ['Friends', 'Employees'],
    blurb: 'A small planter with everything needed to start growing, a gift that keeps going.',
    inside: 'a small planter and growing essentials' },
  // Wellness & self-care
  { sku: 'TH-WEL-01', name: 'Spa Relaxation Box', cat: 'Wellness & self-care', occ: ['Birthdays', 'Work anniversaries'], rec: ['Family', 'Friends', 'Employees'],
    blurb: 'Bath salts, a candle and calming oils for a quiet evening in.',
    inside: 'bath salts, a candle and calming oils' },
  { sku: 'TH-WEL-02', name: 'Herbal Tea Sampler', cat: 'Wellness & self-care', occ: ['Diwali', 'Work anniversaries', 'Birthdays'], rec: ['Clients', 'Employees', 'Family'],
    blurb: 'A selection of herbal and classic teas in a wooden-style gift box.',
    inside: 'an assortment of herbal and classic teas' },
  { sku: 'TH-WEL-03', name: 'Self-Care Journal Set', cat: 'Wellness & self-care', occ: ['Birthdays', 'Work anniversaries'], rec: ['Employees', 'Friends'],
    blurb: 'A journal, pen and tea to help someone slow down and reflect.',
    inside: 'a journal, a pen and a little tea' },
  { sku: 'TH-WEL-04', name: 'Aromatherapy Set', cat: 'Wellness & self-care', occ: ['Housewarming', 'Birthdays'], rec: ['Family', 'Partners'],
    blurb: 'Essential oils and a gentle diffuser for a calmer home.',
    inside: 'essential oils and a small diffuser' },
  // Wedding favours
  { sku: 'TH-WED-01', name: 'Wedding Favour Boxes', cat: 'Wedding favours', occ: ['Weddings'], rec: ['Family', 'Friends'],
    blurb: 'Small boxes of sweets or dry fruits as a thank-you to every guest.',
    inside: 'small boxes of sweets or dry fruits for each guest' },
  { sku: 'TH-WED-02', name: 'Bridal Blessings Box', cat: 'Wedding favours', occ: ['Weddings'], rec: ['Family', 'Partners'],
    blurb: 'A keepsake box of blessings, sweets and small treasures for the bride and her family.',
    inside: 'sweets, a keepsake and a note of blessings' },
  { sku: 'TH-WED-03', name: 'Return Gift Jars', cat: 'Wedding favours', occ: ['Weddings', 'Birthdays'], rec: ['Friends', 'Family'],
    blurb: 'Mini jars of sweets or nuts, tied with a ribbon, perfect as return gifts.',
    inside: 'mini jars of sweets or nuts with a ribbon' },
  { sku: 'TH-WED-04', name: 'Guest Welcome Hamper', cat: 'Wedding favours', occ: ['Weddings'], rec: ['Family', 'Friends'],
    blurb: 'A cheerful welcome hamper for out-of-town guests, with snacks, essentials and a note.',
    inside: 'snacks, travel essentials and a welcome note' },
]

const collections = [
  { title: 'Diwali gifts', description: 'Sweets, diyas and hampers for the festival of lights.', pick: 'Diwali' },
  { title: 'Corporate favourites', description: 'Dependable gifts for teams, clients and partners.', pick: 'corp' },
  { title: 'Wedding favours', description: 'Thoughtful thank-yous for guests and the families.', pick: 'wed' },
]

async function run(payload: Payload) {
  const make = async (collection: string, data: Record<string, unknown>) =>
    (await payload.create({ collection, data, context: ctx() } as never)) as unknown as Doc
  const findOne = async (collection: string, where: Record<string, unknown>) =>
    ((await payload.find({ collection, where, limit: 1, depth: 0 } as never)) as { docs: Doc[] })
      .docs[0]

  const catId: Record<string, number> = {}
  for (const [i, name] of categories.entries()) {
    const existing = await findOne('categories', { name: { equals: name } })
    catId[name] = (existing ?? (await make('categories', { name, sortOrder: i }))).id
  }
  const tagId: Record<string, number> = {}
  for (const [type, names] of [['occasion', occasions], ['recipient', recipients]] as const) {
    for (const name of names) {
      const existing = await findOne('tags', { name: { equals: name }, type: { equals: type } })
      tagId[`${type}:${name}`] = (existing ?? (await make('tags', { name, type }))).id
    }
  }

  const productId: Record<string, number> = {}
  for (const p of products) {
    const existing = await findOne('products', { sku: { equals: p.sku } })
    if (existing) {
      productId[p.sku] = existing.id
      continue
    }
    const doc = await make('products', {
      name: p.name,
      sku: p.sku,
      shortDescription: p.blurb,
      description: richText(
        `A thoughtful gift that typically includes ${p.inside}. It is packed with care and ready to give.`,
        'Contents, sizes and packaging can be tailored to your budget and occasion. Add it to your enquiry list and tell us what you need, and we will reply with a quote.',
      ),
      priceMode: 'onRequest',
      categories: [catId[p.cat]],
      occasions: p.occ.map((n) => tagId[`occasion:${n}`]),
      recipients: p.rec.map((n) => tagId[`recipient:${n}`]),
      _status: 'published',
    })
    productId[p.sku] = doc.id
  }

  const picks = (c: (typeof collections)[number]) => {
    const list =
      c.pick === 'Diwali'
        ? products.filter((p) => p.occ.includes('Diwali'))
        : c.pick === 'corp'
          ? products.filter((p) => p.cat === 'Corporate gifting' || p.rec.includes('Clients'))
          : products.filter((p) => p.occ.includes('Weddings'))
    return list.slice(0, 8).map((p) => productId[p.sku])
  }
  for (const c of collections) {
    if (await findOne('curated-collections', { title: { equals: c.title } })) continue
    await make('curated-collections', {
      title: c.title,
      description: c.description,
      products: picks(c),
      featured: true,
    })
  }

  // Correct the brand spelling if an earlier name was saved
  const settings = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as {
    siteName?: string
  }
  if (!settings.siteName || /^tish[a-z]*\s*house$/i.test(settings.siteName.trim())) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { siteName: 'Tishya House' },
      context: ctx(),
    } as never)
  }
}

try {
  const payload = await getPayload({ config })
  const done = await payload.kv.get(KEY)
  if (done) {
    console.log('Starter catalogue already added earlier. Nothing to do.')
  } else {
    await run(payload)
    await payload.kv.set(KEY, { at: new Date().toISOString() })
    console.log(`Starter catalogue added: ${products.length} products, ${categories.length} categories.`)
  }
} catch (error) {
  console.error('Starter catalogue skipped (the site will still deploy):', error)
}
process.exit(0)
