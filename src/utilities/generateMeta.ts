import type { Metadata } from 'next'

import type { CuratedCollection, Media, Page, Product, Config } from '../payload-types'

import { BRAND_NAME, OG_IMAGE_PATH } from '@/lib/config'

import { getServerSideURL } from './getURL'
import { mergeOpenGraph } from './mergeOpenGraph'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + OG_IMAGE_PATH

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Product> | Partial<CuratedCollection> | null
}): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const path = doc?.slug && doc.slug !== 'home' ? `/${doc.slug}` : '/'
  const title = doc?.meta?.title ? `${doc.meta.title} | ${BRAND_NAME}` : BRAND_NAME

  return {
    description: doc?.meta?.description,
    alternates: { canonical: path },
    openGraph: mergeOpenGraph({
      ...(doc?.meta?.description ? { description: doc.meta.description } : {}),
      images: [{ url: ogImage }],
      title,
      url: path,
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      ...(doc?.meta?.description ? { description: doc.meta.description } : {}),
      images: [ogImage],
    },
    title,
  }
}
