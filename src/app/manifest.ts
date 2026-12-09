import type { MetadataRoute } from 'next'

import { BRAND_NAME } from '@/lib/config'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: BRAND_NAME,
    description: 'Wedding and corporate gifting. Browse gifts and send one enquiry for a quote.',
    start_url: '/',
    display: 'browser',
    background_color: '#fff6e8',
    theme_color: '#c8452c',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  }
}
