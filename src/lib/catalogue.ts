import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'

import type { Banner, Category, Product, Tag } from '@/payload-types'

export const PAGE_SIZE = 12

export const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
] as const
export type SortValue = (typeof SORTS)[number]['value']

const SORT_FIELD: Record<Exclude<SortValue, 'featured'>, string> = {
  newest: '-createdAt',
  'price-asc': 'price',
  'price-desc': '-price',
  name: 'name',
}

export type RawSearchParams = Record<string, string | string[] | undefined>

export type ListingParams = {
  q: string
  sort: SortValue | null
  page: number
  occasion: string[]
  recipient: string[]
  budget: string[]
  category: string[]
}

const SLUG = /^[a-z0-9-]{1,100}$/
const asList = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value ? [value] : []).slice(0, 12)
const slugs = (value: string | string[] | undefined) => asList(value).filter((v) => SLUG.test(v))

/** Reads the URL into validated values. Anything unexpected is dropped, never passed to a query. */
export function parseListingParams(raw: RawSearchParams): ListingParams {
  const first = (value: string | string[] | undefined) => asList(value)[0] ?? ''
  const sort = SORTS.find((s) => s.value === first(raw.sort))?.value ?? null
  const page = Number.parseInt(first(raw.page), 10)

  return {
    q: first(raw.q).trim().slice(0, 100),
    sort,
    page: Number.isFinite(page) && page > 0 && page < 1000 ? page : 1,
    occasion: slugs(raw.occasion),
    recipient: slugs(raw.recipient),
    budget: slugs(raw.budget),
    category: slugs(raw.category),
  }
}

/** Query string for a listing link; empty values are left out. */
export function listingQuery(
  params: Partial<ListingParams>,
  overrides: Partial<ListingParams> = {},
) {
  const merged = { ...params, ...overrides }
  const search = new URLSearchParams()
  if (merged.q) search.set('q', merged.q)
  if (merged.sort) search.set('sort', merged.sort)
  for (const key of ['occasion', 'recipient', 'budget', 'category'] as const) {
    for (const value of merged[key] ?? []) search.append(key, value)
  }
  if (merged.page && merged.page > 1) search.set('page', String(merged.page))
  const text = search.toString()
  return text ? `?${text}` : ''
}

export const hasActiveFilters = (params: ListingParams) =>
  Boolean(
    params.q ||
    params.occasion.length ||
    params.recipient.length ||
    params.budget.length ||
    params.category.length,
  )

export type FilterOptions = {
  occasion: Tag[]
  recipient: Tag[]
  budget: Tag[]
  categories: Category[]
}

/** Everything the filter panel can offer. Public read only returns published/open data. */
export async function getFilterOptions(): Promise<FilterOptions> {
  const payload = await getPayload({ config: configPromise })
  const [tags, categories] = await Promise.all([
    payload.find({
      collection: 'tags',
      limit: 200,
      pagination: false,
      sort: 'name',
      depth: 0,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'categories',
      where: { parent: { exists: false } },
      limit: 100,
      pagination: false,
      sort: 'sortOrder',
      depth: 0,
      overrideAccess: false,
    }),
  ])

  return {
    occasion: tags.docs.filter((t) => t.type === 'occasion'),
    recipient: tags.docs.filter((t) => t.type === 'recipient'),
    budget: tags.docs.filter((t) => t.type === 'budget'),
    categories: categories.docs,
  }
}

export type ListingResult = {
  products: Product[]
  totalDocs: number
  totalPages: number
  page: number
}

type QueryArgs = {
  params: ListingParams
  /** Narrows the listing before the visitor's filters (a category's or collection's own products). */
  base?: Where
  /** Product ids in the order a curated collection shows them; used for the "Featured" sort. */
  curatedIds?: number[]
}

const CARD_FIELDS = {
  name: true,
  slug: true,
  sku: true,
  images: true,
  priceMode: true,
  price: true,
  moq: true,
  shortDescription: true,
} as const

/** Tag ids for slugs of one type, so a slug from the URL can never match a tag of another type. */
async function tagIds(type: Tag['type'], tagSlugs: string[]): Promise<number[]> {
  if (!tagSlugs.length) return []
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'tags',
    where: { and: [{ type: { equals: type } }, { slug: { in: tagSlugs } }] },
    limit: 50,
    pagination: false,
    depth: 0,
    select: { slug: true },
    overrideAccess: false,
  })
  return docs.map((d) => d.id)
}

async function categoryIds(categorySlugs: string[]): Promise<number[]> {
  if (!categorySlugs.length) return []
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { in: categorySlugs } },
    limit: 50,
    pagination: false,
    depth: 0,
    select: { slug: true },
    overrideAccess: false,
  })
  return docs.map((d) => d.id)
}

/**
 * Published products for a listing. Several values inside one filter group match
 * any of them (Diwali OR Holi); different groups all have to match.
 * An unknown slug in a group matches nothing instead of being ignored, so a
 * stale link shows "no gifts" rather than an unfiltered list.
 */
export async function queryProducts({
  params,
  base,
  curatedIds,
}: QueryArgs): Promise<ListingResult> {
  const payload = await getPayload({ config: configPromise })

  const [occasions, recipients, budgets, categories] = await Promise.all([
    tagIds('occasion', params.occasion),
    tagIds('recipient', params.recipient),
    tagIds('budget', params.budget),
    categoryIds(params.category),
  ])

  const and: Where[] = []
  if (base) and.push(base)
  if (params.q) {
    and.push({
      or: [
        { name: { like: params.q } },
        { sku: { like: params.q } },
        { shortDescription: { like: params.q } },
      ],
    })
  }
  const group = (field: string, wanted: string[], found: number[]) => {
    if (!wanted.length) return
    and.push(found.length ? { [field]: { in: found } } : { id: { equals: -1 } })
  }
  group('occasions', params.occasion, occasions)
  group('recipients', params.recipient, recipients)
  group('budgetBand', params.budget, budgets)
  group('categories', params.category, categories)

  const where: Where | undefined = and.length ? { and } : undefined
  const sort = params.sort ?? (curatedIds ? 'featured' : 'newest')

  if (sort === 'featured' && curatedIds) {
    // Curated order lives in the collection, so sort in memory (collections are small).
    const all = await payload.find({
      collection: 'products',
      where,
      limit: 500,
      pagination: false,
      depth: 1,
      select: CARD_FIELDS,
      overrideAccess: false,
    })
    const rank = new Map(curatedIds.map((id, i) => [id, i]))
    const ordered = all.docs.sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0))
    const totalPages = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE))
    const page = Math.min(params.page, totalPages)
    return {
      products: ordered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) as Product[],
      totalDocs: ordered.length,
      totalPages,
      page,
    }
  }

  const result = await payload.find({
    collection: 'products',
    where,
    sort: SORT_FIELD[sort === 'featured' ? 'newest' : sort],
    limit: PAGE_SIZE,
    page: params.page,
    depth: 1,
    select: CARD_FIELDS,
    overrideAccess: false,
  })

  return {
    products: result.docs as Product[],
    totalDocs: result.totalDocs,
    totalPages: Math.max(1, result.totalPages),
    page: result.page ?? 1,
  }
}

/** The current "listing top" banner, if one is inside its start/end window. */
export async function getListingBanner(): Promise<Banner | null> {
  const payload = await getPayload({ config: configPromise })
  const now = new Date().toISOString()
  const { docs } = await payload.find({
    collection: 'banners',
    where: {
      and: [
        { placement: { equals: 'listingTop' } },
        { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
        { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
      ],
    },
    sort: '-createdAt',
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return docs[0] ?? null
}
