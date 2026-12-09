import type { Metadata } from 'next/types'

import React from 'react'

import { ListingView } from '@/components/listing/ListingView'
import {
  getFilterOptions,
  getListingBanner,
  parseListingParams,
  queryProducts,
} from '@/lib/catalogue'
import type { RawSearchParams } from '@/lib/catalogue'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Args = { searchParams: Promise<RawSearchParams> }

export default async function SearchPage({ searchParams }: Args) {
  const query = parseListingParams(await searchParams)

  const [result, options, banner, settings] = await Promise.all([
    queryProducts({ params: query }),
    getFilterOptions(),
    getListingBanner(),
    getCachedGlobal('site-settings', 1)(),
  ])

  return (
    <ListingView
      basePath="/search"
      title={query.q ? `Results for “${query.q}”` : 'All gifts'}
      crumbs={[{ label: 'Home', href: '/' }, { label: 'Search' }]}
      params={query}
      options={options}
      result={result}
      settings={settings}
      banner={banner}
      withSearch
      withCategories
    />
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedGlobal('site-settings', 0)()
  return { title: `Search | ${settings.siteName}`, robots: { index: false, follow: true } }
}
