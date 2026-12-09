import type { Metadata } from 'next'

import type { Media, SiteSetting } from '@/payload-types'

import { BRAND_NAME } from '@/lib/config'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

/** Full address for a path on this site, or an image address that is already absolute. */
export const absoluteUrl = (path = '/') => new URL(path, getServerSideURL()).toString()

type SeoImage = Pick<Media, 'url' | 'width' | 'height' | 'alt'>

type MetaArgs = {
  /** Page title as it should read in a search result, brand included. */
  title: string
  description?: string | null
  /** Path of the canonical address, e.g. /products/diya-set (no filters). */
  path: string
  image?: SeoImage | null
  /** Keep the page out of search results (filtered and sorted listings, private pages). */
  noindex?: boolean
}

/** Title, description, canonical address, link-preview (Open Graph / Twitter) and robots in one place. */
export const buildMetadata = ({ title, description, path, image, noindex }: MetaArgs): Metadata => {
  const images = image?.url
    ? [
        {
          url: absoluteUrl(image.url),
          ...(image.width ? { width: image.width } : {}),
          ...(image.height ? { height: image.height } : {}),
          ...(image.alt ? { alt: image.alt } : {}),
        },
      ]
    : undefined

  return {
    title,
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: mergeOpenGraph({
      title,
      url: path,
      ...(description ? { description } : {}),
      ...(images ? { images } : {}),
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      ...(description ? { description } : {}),
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  }
}

const context = 'https://schema.org'

export const organizationJsonLd = (
  settings: Pick<SiteSetting, 'siteName' | 'phone' | 'email'>,
) => ({
  '@context': context,
  '@type': 'Organization',
  name: settings.siteName || BRAND_NAME,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/icon-512.png'),
  description:
    'Wedding and corporate gifts for weddings, teams and clients. Browse the catalogue and send one enquiry for a quote.',
  areaServed: 'IN',
  ...(settings.email ? { email: settings.email } : {}),
  ...(settings.phone
    ? {
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: settings.phone,
            contactType: 'sales',
            areaServed: 'IN',
          },
        ],
      }
    : {}),
})

export const faqJsonLd = (items: { question: string; answer: string }[]) => ({
  '@context': context,
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
})

export const websiteJsonLd = (name: string) => ({
  '@context': context,
  '@type': 'WebSite',
  name,
  url: absoluteUrl('/'),
  inLanguage: 'en-IN',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${absoluteUrl('/search')}?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
})

export const breadcrumbJsonLd = (crumbs: { label: string; href?: string }[]) => ({
  '@context': context,
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: crumb.label,
    ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
  })),
})

type ProductLd = {
  name: string
  sku: string
  description?: string | null
  path: string
  images: string[]
  priceMode?: string | null
  price?: number | null
  moq?: number | null
  leadTimeDays?: number | null
  customisation?: string[]
}

/** Offers are only included when a price is shown on the site; "price on request" has none. */
export const productJsonLd = (p: ProductLd) => {
  const priced = typeof p.price === 'number' && p.priceMode !== 'onRequest'
  const priceSpecification = {
    '@type': 'PriceSpecification',
    priceCurrency: 'INR',
    price: p.price,
    valueAddedTaxIncluded: true,
  }
  const eligibleQuantity = p.moq
    ? { eligibleQuantity: { '@type': 'QuantitativeValue', minValue: p.moq } }
    : {}
  const property = (name: string, value: string | number) => ({
    '@type': 'PropertyValue',
    name,
    value,
  })
  const additionalProperty = [
    ...(p.moq ? [property('Minimum order quantity', p.moq)] : []),
    ...(p.leadTimeDays ? [property('Lead time (days)', p.leadTimeDays)] : []),
    ...(p.customisation?.length ? [property('Customisation', p.customisation.join(', '))] : []),
  ]

  return {
    '@context': context,
    '@type': 'Product',
    name: p.name,
    sku: p.sku,
    url: absoluteUrl(p.path),
    ...(p.description ? { description: p.description } : {}),
    ...(p.images.length ? { image: p.images.map(absoluteUrl) } : {}),
    brand: { '@type': 'Brand', name: BRAND_NAME },
    ...(additionalProperty.length ? { additionalProperty } : {}),
    ...(priced
      ? {
          offers:
            p.priceMode === 'startingFrom'
              ? {
                  '@type': 'AggregateOffer',
                  priceCurrency: 'INR',
                  lowPrice: p.price,
                  url: absoluteUrl(p.path),
                  ...eligibleQuantity,
                }
              : {
                  '@type': 'Offer',
                  priceCurrency: 'INR',
                  price: p.price,
                  priceSpecification,
                  url: absoluteUrl(p.path),
                  ...eligibleQuantity,
                },
        }
      : {}),
  }
}
