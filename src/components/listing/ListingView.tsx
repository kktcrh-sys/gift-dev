import Link from 'next/link'
import React from 'react'

import type { Banner, SiteSetting } from '@/payload-types'

import { TrackOnView } from '@/components/Analytics/TrackOnView'
import { JsonLd } from '@/components/JsonLd'
import { redactSearch, toItem } from '@/lib/analytics'
import { ProductCard } from '@/components/ProductCard'
import { telHref, whatsappHref } from '@/lib/contact'
import { breadcrumbJsonLd } from '@/lib/seo'
import {
  hasActiveFilters,
  type FilterOptions,
  type ListingParams,
  type ListingResult,
} from '@/lib/catalogue'
import { ListingBanner } from './ListingBanner'
import { ListingFilters } from './ListingFilters'
import { ListingPagination } from './ListingPagination'

type Props = {
  basePath: string
  title: string
  intro?: React.ReactNode
  /** Trail above the title, e.g. Home / Category. */
  crumbs?: { label: string; href?: string }[]
  header?: React.ReactNode
  params: ListingParams
  options: FilterOptions
  result: ListingResult
  settings: SiteSetting
  banner?: Banner | null
  withSearch?: boolean
  withCategories?: boolean
  withFeatured?: boolean
}

export const ListingView: React.FC<Props> = ({
  basePath,
  title,
  intro,
  crumbs,
  header,
  params,
  options,
  result,
  settings,
  banner,
  withSearch,
  withCategories,
  withFeatured,
}) => {
  const wa = whatsappHref(settings.whatsappNumber, `Hi, I'm looking for gifts: ${title}`)
  const tel = telHref(settings.phone)
  const filtered = hasActiveFilters(params)
  // e.g. "category_festive-hampers", "collections_diwali", "search"
  const listName = basePath.replace(/^\//, '').replace(/\//g, '_') || 'all'
  const filterValue = (['occasion', 'recipient', 'budget', 'category'] as const)
    .flatMap((key) => params[key].map((slug) => `${key}:${slug}`))
    .join(',')
    .slice(0, 100)
  const trackKey = JSON.stringify(params)

  return (
    <div className="container pt-8 pb-24 sm:pt-12">
      {crumbs && <JsonLd data={breadcrumbJsonLd(crumbs)} />}
      {crumbs && (
        <nav
          aria-label="Breadcrumb"
          className="mb-5 font-label text-[0.6875rem] uppercase tracking-[0.06em] text-ink/70"
        >
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="underline-offset-2 hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <ListingBanner banner={banner ?? null} />
      {header}

      <header className="mb-10 max-w-3xl border-b border-marigold/30 pb-6">
        <h1 className="text-4xl font-normal tracking-tight text-cocoa sm:text-5xl">{title}</h1>
        {intro && <div className="mt-3 font-normal text-ink/75">{intro}</div>}
      </header>

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside>
          <ListingFilters
            action={basePath}
            params={params}
            options={options}
            withSearch={withSearch}
            withCategories={withCategories}
            withFeatured={withFeatured}
          />
        </aside>

        <section aria-label="Gifts" data-list-name={listName}>
          {/* Keyed by the query so moving between pages/filters reports again */}
          <TrackOnView
            key={`list-${trackKey}`}
            event="view_item_list"
            params={{
              item_list_id: listName,
              item_list_name: listName,
              items: result.products.slice(0, 12).map((product) => toItem(product)),
            }}
          />
          {params.q && (
            <TrackOnView
              key={`search-${trackKey}`}
              event="search"
              params={{ search_term: redactSearch(params.q) }}
            />
          )}
          {(filterValue || params.sort) && (
            <TrackOnView
              key={`filter-${trackKey}`}
              event="filter_use"
              params={{
                filter_type: listName,
                filter_value: filterValue || undefined,
                sort: params.sort ?? undefined,
              }}
            />
          )}
          <p className="eyebrow mb-4 !text-ink/70" role="status">
            {result.totalDocs} {result.totalDocs === 1 ? 'gift' : 'gifts'}
            {filtered
              ? result.totalDocs === 1
                ? ' matches your filters'
                : ' match your filters'
              : ''}
          </p>

          {result.products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-3">
              {result.products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} gstLabel={settings.gstLabel} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="border border-dashed border-marigold/50 bg-ivory p-8 text-center rounded-xl">
              <p className="font-medium">
                {filtered ? 'No gifts match these filters.' : 'No gifts here yet.'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {filtered ? 'Try removing a filter, or ' : 'Tell us what you need and '}
                we&apos;ll suggest options.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3 text-sm">
                {filtered && (
                  <Link href={basePath} className="underline underline-offset-2">
                    Clear all filters
                  </Link>
                )}
                {wa && (
                  <a href={wa} className="underline underline-offset-2">
                    Ask on WhatsApp
                  </a>
                )}
                {tel && (
                  <a href={tel} className="underline underline-offset-2">
                    Call us
                  </a>
                )}
              </div>
            </div>
          )}

          <ListingPagination
            basePath={basePath}
            params={params}
            page={result.page}
            totalPages={result.totalPages}
          />
        </section>
      </div>
    </div>
  )
}
