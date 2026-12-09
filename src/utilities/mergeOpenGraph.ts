import type { Metadata } from 'next'
import { BRAND_NAME, OG_IMAGE_PATH } from '@/lib/config'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  locale: 'en_IN',
  description: 'Wedding and corporate gifting. Browse gifts and send one enquiry for a quote.',
  images: [
    {
      url: `${getServerSideURL()}${OG_IMAGE_PATH}`,
      width: 1200,
      height: 630,
      alt: `${BRAND_NAME}: wedding and corporate gifting`,
    },
  ],
  siteName: BRAND_NAME,
  title: BRAND_NAME,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
