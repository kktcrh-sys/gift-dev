import type { Metadata } from 'next'

import configPromise from '@payload-config'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { ListingView } from '@/components/listing/ListingView'
import {
  getFilterOptions,
  getListingBanner,
  hasActiveFilters,
  parseListingParams,
  queryProducts,
} from '@/lib/catalogue'
import type { RawSearchParams } from '@/lib/catalogue'
import { buildMetadata } from '@/lib/seo'
import { docPath } from '@/utilities/docPath'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Args = {
  params: Promise<{ slug: string }>
  searchParams: Promise<RawSearchParams>
}

const getCategory = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    pagination: false,
    overrideAccess: false,
  })
  return docs[0] ?? null
})

export default async function CategoryPage({ params, searchParams }: Args) {
  const { slug } = await params
  const category = await getCategory(decodeURIComponent(slug))
  if (!category) notFound()

  const query = parseListingParams(await searchParams)
  const payload = await getPayload({ config: configPromise })

  // The category and everything nested under it (the nested-docs plugin keeps `breadcrumbs`)
  const [descendants, children, options, banner, settings] = await Promise.all([
    payload.find({
      collection: 'categories',
      where: { 'breadcrumbs.doc': { equals: category.id } },
      limit: 200,
      pagination: false,
      depth: 0,
      select: { slug: true },
      overrideAccess: false,
    }),
    payload.find({
      collection: 'categories',
      where: { parent: { equals: category.id } },
      sort: 'sortOrder',
      limit: 50,
      pagination: false,
      depth: 0,
      overrideAccess: false,
    }),
    getFilterOptions(),
    getListingBanner(),
    getCachedGlobal('site-settings', 1)(),
  ])
  const ids = [...new Set([category.id, ...descendants.docs.map((d) => d.id)])]
  const result = await queryProducts({
    params: query,
    base: { categories: { in: ids } },
  })

  const trail = (category.breadcrumbs ?? []).slice(0, -1).map((b) => ({
    label: b.label ?? '',
    href: b.url ?? undefined,
  }))

  return (
    <ListingView
      basePath={docPath('categories', category.slug)}
      title={category.name}
      crumbs={[
        { label: 'Home', href: '/' },
        ...trail.filter((t) => t.label),
        { label: category.name },
      ]}
      header={
        children.docs.length > 0 ? (
          <ul className="mb-6 flex flex-wrap gap-2" aria-label="Sub-categories">
            {children.docs.map((child) => (
              <li key={child.id}>
                <Link
                  href={docPath('categories', child.slug)}
                  className="inline-flex h-9 items-center rounded-full border border-border bg-background px-4 text-sm hover:bg-accent"
                >
                  {child.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : undefined
      }
      params={query}
      options={options}
      result={result}
      settings={settings}
      banner={banner}
    />
  )
}

export async function generateMetadata({ params, searchParams }: Args): Promise<Metadata> {
  const { slug } = await params
  const query = parseListingParams(await searchParams)
  const category = await getCategory(decodeURIComponent(slug))
  const settings = await getCachedGlobal('site-settings', 0)()
  if (!category) return { title: `Not found | ${settings.siteName}` }
  const path = docPath('categories', category.slug)
  return buildMetadata({
    title: `${category.name} gifts | ${settings.siteName}`,
    description: `Browse ${category.name.toLowerCase()} gift ideas for wedding and corporate gifting. Shortlist what you like and send one enquiry for a quote.`,
    path: query.page > 1 ? `${path}?page=${query.page}` : path,
    image: typeof category.image === 'object' ? category.image : null,
    noindex: hasActiveFilters(query) || Boolean(query.sort),
  })
}
