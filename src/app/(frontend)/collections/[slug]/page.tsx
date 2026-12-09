import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { Media } from '@/components/Media'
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

/** Collection read is public, so the start/end window is enforced here. */
const getCollection = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const now = new Date().toISOString()
  const { docs } = await payload.find({
    collection: 'curated-collections',
    where: {
      and: [
        { slug: { equals: slug } },
        { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
        { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
      ],
    },
    limit: 1,
    depth: 1,
    pagination: false,
    overrideAccess: false,
  })
  return docs[0] ?? null
})

export default async function CollectionPage({ params, searchParams }: Args) {
  const { slug } = await params
  const collection = await getCollection(decodeURIComponent(slug))
  if (!collection) notFound()

  const query = parseListingParams(await searchParams)
  const ids = (collection.products ?? []).map((p) => (typeof p === 'object' ? p.id : p))

  const [result, options, banner, settings] = await Promise.all([
    queryProducts({
      params: query,
      base: ids.length ? { id: { in: ids } } : { id: { equals: -1 } },
      curatedIds: ids,
    }),
    getFilterOptions(),
    getListingBanner(),
    getCachedGlobal('site-settings', 1)(),
  ])

  const hero = collection.heroImage

  return (
    <ListingView
      basePath={docPath('curated-collections', collection.slug)}
      title={collection.title}
      intro={collection.description}
      crumbs={[{ label: 'Home', href: '/' }, { label: collection.title }]}
      header={
        hero && typeof hero === 'object' ? (
          <div className="relative mb-6 aspect-[3/1] overflow-hidden rounded-xl bg-muted">
            <Media resource={hero} fill size="100vw" priority imgClassName="object-cover" />
          </div>
        ) : undefined
      }
      params={query}
      options={options}
      result={result}
      settings={settings}
      banner={banner}
      withCategories
      withFeatured
    />
  )
}

export async function generateMetadata({ params, searchParams }: Args): Promise<Metadata> {
  const { slug } = await params
  const query = parseListingParams(await searchParams)
  const collection = await getCollection(decodeURIComponent(slug))
  const settings = await getCachedGlobal('site-settings', 0)()
  if (!collection) return { title: `Not found | ${settings.siteName}` }
  const path = docPath('curated-collections', collection.slug)
  const image = collection.meta?.image ?? collection.heroImage
  return buildMetadata({
    title: collection.meta?.title || `${collection.title} | ${settings.siteName}`,
    description: collection.meta?.description || collection.description,
    path: query.page > 1 ? `${path}?page=${query.page}` : path,
    image: typeof image === 'object' ? image : null,
    noindex: hasActiveFilters(query) || Boolean(query.sort),
  })
}
