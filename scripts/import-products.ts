/**
 * Bulk add or update products from a CSV file. Matches on SKU: an existing SKU is updated,
 * a new one is created. Nothing is written unless you add the word apply.
 *
 *   npm run import -- products.csv                  check the file and show what would happen
 *   npm run import -- products.csv apply            write it (products are saved as drafts)
 *   npm run import -- products.csv apply publish    also publish rows whose status is "published"
 *   add create-missing to create categories / tags that don't exist yet
 *
 * Columns (header row required; only sku is always needed, name is needed for new SKUs):
 *   sku, name, short_description, description, price_mode (exact|startingFrom|onRequest), price,
 *   moq, lead_time_days, categories, occasions, recipients, budget_band, images, status
 * Lists (categories, occasions, recipients, images) are separated by | and use the NAME shown in
 * the admin; images use the uploaded file name (upload photos in the admin first).
 * Blank cells leave the existing value alone. A row with a problem is reported and skipped.
 */
import { readFileSync } from 'node:fs'

import config from '@payload-config'
import { getPayload } from 'payload'

import { PRICE_MODES } from '@/lib/config'

// Payload's `run` command drops --flags, so options are plain words after the file name
const args = process.argv.slice(2)
const flag = (name: string) => args.includes(name)
const APPLY = flag('apply')
const PUBLISH = flag('publish')
const CREATE_MISSING = flag('create-missing')
const file = args.find((a) => a.endsWith('.csv'))

if (!file) {
  console.error('Usage: npm run import -- <file.csv> [apply] [publish] [create-missing]')
  process.exit(1)
}

/** Minimal RFC 4180 reader: quoted cells, doubled quotes, commas and newlines inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const src = text.replace(/^﻿/, '')
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') (cell += '"'), i++
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') (row.push(cell), (cell = ''))
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(cell)
      cell = ''
      if (row.some((v) => v.trim() !== '')) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some((v) => v.trim() !== '')) rows.push(row)
  return rows
}

const payload = await getPayload({ config })
// Revalidation hooks call next/cache, which only exists inside the running site; the shop is refreshed at the end instead
const ctx = () => ({ disableRevalidate: true })
const touched: string[] = []

const [header, ...body] = parseCsv(readFileSync(file, 'utf8'))
const cols = header.map((h) => h.trim().toLowerCase())
const get = (row: string[], name: string) => (row[cols.indexOf(name)] ?? '').trim()
const list = (value: string) => value.split('|').map((v) => v.trim()).filter(Boolean)
const paragraphs = (text: string) => ({
  root: {
    type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
    children: text.split(/\n{2,}/).map((t) => t.trim()).filter(Boolean).map((t) => ({
      type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr',
      children: [{ type: 'text', text: t, version: 1, format: 0, detail: 0, mode: 'normal', style: '' }],
    })),
  },
})

// Lookups cached by lower-cased name
const caches = { categories: new Map<string, number>(), tags: new Map<string, number>(), media: new Map<string, number>() }
async function load() {
  for (const c of (await payload.find({ collection: 'categories', limit: 1000, pagination: false, depth: 0 })).docs)
    caches.categories.set(c.name.toLowerCase(), c.id)
  for (const t of (await payload.find({ collection: 'tags', limit: 1000, pagination: false, depth: 0 })).docs)
    caches.tags.set(`${t.type}:${t.name.toLowerCase()}`, t.id)
  for (const m of (await payload.find({ collection: 'media', limit: 5000, pagination: false, depth: 0 })).docs)
    if (m.filename) caches.media.set(m.filename.toLowerCase(), m.id)
}
await load()

type Outcome = { line: number; sku: string; result: string; problems: string[] }
const outcomes: Outcome[] = []
const seenSkus = new Set<string>()

for (const [index, row] of body.entries()) {
  const line = index + 2
  const sku = get(row, 'sku')
  const problems: string[] = []
  const note = (result: string) => outcomes.push({ line, sku, result, problems })

  if (!sku) { problems.push('sku is empty'); note('skipped'); continue }
  if (seenSkus.has(sku.toLowerCase())) { problems.push('same SKU appears twice in this file'); note('skipped'); continue }
  seenSkus.add(sku.toLowerCase())

  const data: Record<string, unknown> = {}
  const name = get(row, 'name')
  if (name) data.name = name
  if (get(row, 'short_description')) data.shortDescription = get(row, 'short_description').slice(0, 300)
  if (get(row, 'description')) data.description = paragraphs(get(row, 'description'))

  const mode = get(row, 'price_mode')
  if (mode) {
    if ((PRICE_MODES as readonly string[]).includes(mode)) data.priceMode = mode
    else problems.push(`price_mode "${mode}" must be one of ${PRICE_MODES.join(', ')}`)
  }
  for (const [column, field, integer] of [['price', 'price', false], ['moq', 'moq', true], ['lead_time_days', 'leadTimeDays', true]] as const) {
    const raw = get(row, column).replace(/[₹,\s]/g, '')
    if (!raw) continue
    const n = Number(raw)
    if (!Number.isFinite(n) || n < 0 || (integer && !Number.isInteger(n))) problems.push(`${column} "${get(row, column)}" is not a valid number`)
    else data[field] = n
  }

  const resolve = async (kind: 'categories' | 'occasion' | 'recipient' | 'budget', names: string[]) => {
    const ids: number[] = []
    for (const n of names) {
      const key = kind === 'categories' ? n.toLowerCase() : `${kind}:${n.toLowerCase()}`
      const cache = kind === 'categories' ? caches.categories : caches.tags
      let id = cache.get(key)
      if (id === undefined && CREATE_MISSING) {
        if (APPLY) {
          id = kind === 'categories'
            ? (await payload.create({ collection: 'categories', data: { name: n }, context: ctx() } as never)).id
            : (await payload.create({ collection: 'tags', data: { name: n, type: kind }, context: ctx() } as never)).id
          cache.set(key, id)
        } else id = -1 // would be created
      }
      if (id === undefined) problems.push(`${kind === 'categories' ? 'category' : kind} "${n}" doesn't exist (use --create-missing)`)
      else ids.push(id)
    }
    return ids
  }
  if (get(row, 'categories')) data.categories = await resolve('categories', list(get(row, 'categories')))
  if (get(row, 'occasions')) data.occasions = await resolve('occasion', list(get(row, 'occasions')))
  if (get(row, 'recipients')) data.recipients = await resolve('recipient', list(get(row, 'recipients')))
  if (get(row, 'budget_band')) {
    const [id] = await resolve('budget', [get(row, 'budget_band')])
    if (id !== undefined) data.budgetBand = id
  }
  if (get(row, 'images')) {
    const ids: number[] = []
    for (const f of list(get(row, 'images'))) {
      const id = caches.media.get(f.toLowerCase())
      if (id === undefined) problems.push(`image "${f}" isn't uploaded yet`)
      else ids.push(id)
    }
    data.images = ids
  }

  const status = get(row, 'status').toLowerCase() || 'draft'
  if (!['draft', 'published'].includes(status)) problems.push(`status "${status}" must be draft or published`)

  const existing = (await payload.find({
    collection: 'products', where: { sku: { equals: sku } }, draft: true, limit: 1, depth: 0, pagination: false,
  })).docs[0]
  if (!existing && !name) problems.push('new SKU needs a name')

  const publishing = PUBLISH && status === 'published'
  if (publishing) {
    const hasImages = Array.isArray(data.images) ? data.images.length > 0 : Boolean(existing?.images?.length)
    if (!hasImages) problems.push('cannot publish without at least one image')
    const mode2 = (data.priceMode ?? existing?.priceMode) as string | undefined
    const price = data.price ?? existing?.price
    if (mode2 !== 'onRequest' && (price === undefined || price === null)) problems.push('cannot publish without a price (or price_mode onRequest)')
  }

  if (problems.length) { note('skipped'); continue }

  // A name shared with a different SKU would collide on the unique slug: add the SKU to it
  if (!existing && name) {
    const clash = await payload.find({ collection: 'products', where: { name: { equals: name } }, draft: true, limit: 1, depth: 0, pagination: false })
    if (clash.docs.length) {
      const slug = `${name}-${sku}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      data.generateSlug = false
      data.slug = slug
    }
  }

  if (!APPLY) { note(existing ? 'would update' : 'would create'); continue }

  try {
    if (existing) {
      await payload.update({ collection: 'products', id: existing.id, data: { ...data, ...(publishing ? { _status: 'published' } : {}) }, draft: !publishing, context: ctx() } as never)
    } else {
      await payload.create({ collection: 'products', data: { ...data, sku, ...(publishing ? { _status: 'published' } : {}) }, draft: !publishing, context: ctx() } as never)
    }
    if (publishing) touched.push(sku)
    note(`${existing ? 'updated' : 'created'}${publishing ? ' + published' : ' (draft)'}`)
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error))
    note('failed')
  }
}

console.log(APPLY ? '\nImport finished.\n' : '\nCHECK ONLY. Nothing was written. Add the word apply to write.\n')
for (const o of outcomes) console.log(`row ${String(o.line).padEnd(4)} ${o.sku.padEnd(16)} ${o.result}${o.problems.length ? '\n         - ' + o.problems.join('\n         - ') : ''}`)
const count = (re: RegExp) => outcomes.filter((o) => re.test(o.result)).length
console.log(`\n${outcomes.length} rows: ${count(/create/)} to create/created, ${count(/update/)} to update/updated, ${count(/skipped|failed/)} skipped or failed.`)

if (APPLY && touched.length) {
  const url = process.env.SITE_REVALIDATE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (url && secret) {
    const slugs = (await payload.find({ collection: 'products', where: { sku: { in: touched } }, limit: 1000, depth: 0, pagination: false, select: { slug: true } })).docs
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
      body: JSON.stringify({ paths: ['/', ...slugs.map((d) => `/products/${d.slug}`)], pagePaths: ['/category/[slug]', '/collections/[slug]', '/search'], tags: ['products-sitemap'] }),
    })
    console.log(`Shop refresh: ${res.ok ? 'done' : 'failed (' + res.status + ')'}`)
  } else {
    console.log('Published rows may not show on the shop until it refreshes: set SITE_REVALIDATE_URL and REVALIDATE_SECRET to refresh it automatically, or re-save a product in the admin.')
  }
}
process.exit(count(/skipped|failed/) ? 2 : 0)
