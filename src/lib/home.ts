import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Banner, Category, CuratedCollection, Product, Tag } from '@/payload-types'

export type HomeData = {
  banners: Banner[]
  categories: Category[]
  collections: (Omit<CuratedCollection, 'products'> & { products: Product[] })[]
  latest: Product[]
  occasions: Tag[]
}

const isDoc = <T extends object>(value: unknown): value is T =>
  typeof value === 'object' && value !== null

/**
 * Everything the home page shows. Every query runs with access control on, so
 * the public only sees published products and banners inside their date window.
 */
export async function getHomeData(): Promise<HomeData> {
  const payload = await getPayload({ config: configPromise })
  const now = new Date().toISOString()
  const inWindow = [
    { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
    { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
  ]

  const [banners, categories, collections, latest, occasions] = await Promise.all([
    payload.find({
      collection: 'banners',
      where: { placement: { equals: 'homeHero' } },
      sort: '-createdAt',
      limit: 3,
      depth: 1,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'categories',
      where: { parent: { exists: false } },
      sort: 'sortOrder',
      limit: 12,
      depth: 1,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'curated-collections',
      where: { and: [{ featured: { equals: true } }, ...inWindow] },
      limit: 3,
      depth: 2,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'products',
      sort: '-createdAt',
      // More than the 8 shown, so the category chips on the home page have gifts to filter
      limit: 32,
      depth: 1,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'tags',
      where: { type: { equals: 'occasion' } },
      sort: 'createdAt', // in the order you added them, so the most important come first
      limit: 8,
      depth: 1,
      overrideAccess: false,
    }),
  ])

  return {
    banners: banners.docs,
    categories: categories.docs,
    collections: collections.docs.map((collection) => ({
      ...collection,
      products: (collection.products ?? [])
        .filter((p): p is Product => isDoc<Product>(p))
        .slice(0, 4),
    })),
    latest: latest.docs,
    occasions: occasions.docs,
  }
}
