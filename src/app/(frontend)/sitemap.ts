import configPromise from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { absoluteUrl } from '@/lib/seo'
import { docPath } from '@/utilities/docPath'

// Rebuilt at most once an hour; nothing here is private (public reads only)
export const revalidate = 3600

// Pages that exist as routes of their own, or that should never be listed
const SKIP_PAGE_SLUGS = new Set(['home', 'search', 'enquiry', 'thank-you'])

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config: configPromise })
  const now = new Date().toISOString()
  const published = { _status: { equals: 'published' } } as const
  const inWindow = [
    { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
    { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
  ]
  const find = { depth: 0, limit: 5000, pagination: false, overrideAccess: false } as const

  const [products, categories, collections, pages] = await Promise.all([
    payload.find({
      ...find,
      collection: 'products',
      where: published,
      select: { slug: true, updatedAt: true },
    }),
    payload.find({ ...find, collection: 'categories', select: { slug: true, updatedAt: true } }),
    payload.find({
      ...find,
      collection: 'curated-collections',
      where: { and: inWindow },
      select: { slug: true, updatedAt: true },
    }),
    payload.find({
      ...find,
      collection: 'pages',
      where: published,
      select: { slug: true, updatedAt: true },
    }),
  ])

  const entry = (
    path: string,
    updatedAt: string | undefined,
    priority: number,
    changeFrequency: 'daily' | 'weekly' | 'monthly',
  ) => ({
    url: absoluteUrl(path),
    lastModified: updatedAt,
    changeFrequency,
    priority,
  })

  return [
    entry('/', undefined, 1, 'daily'),
    ...categories.docs
      .filter((d) => d.slug)
      .map((d) => entry(docPath('categories', d.slug), d.updatedAt, 0.8, 'weekly')),
    ...collections.docs
      .filter((d) => d.slug)
      .map((d) => entry(docPath('curated-collections', d.slug), d.updatedAt, 0.8, 'weekly')),
    ...products.docs
      .filter((d) => d.slug)
      .map((d) => entry(docPath('products', d.slug), d.updatedAt, 0.7, 'weekly')),
    ...pages.docs
      .filter((d) => d.slug && !SKIP_PAGE_SLUGS.has(d.slug))
      .map((d) => entry(docPath('pages', d.slug), d.updatedAt, 0.5, 'monthly')),
  ]
}
