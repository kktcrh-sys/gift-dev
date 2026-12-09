import type { MetadataRoute } from 'next'

import { absoluteUrl } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  // The admin deployment is for staff only: keep it out of search results entirely
  if (process.env.APP_MODE === 'admin') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }

  const disallow = ['/admin', '/api/', '/next/', '/internal/']

  // AI assistants and answer engines are welcome, so they can read and cite the catalogue.
  // Remove a name from this list to opt that crawler out (the first four fetch pages live
  // when someone asks a question; the rest collect content for search or model training).
  const aiCrawlers = [
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Perplexity-User',
    'Claude-SearchBot',
    'Claude-User',
    'GPTBot',
    'ClaudeBot',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
  ]

  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      ...aiCrawlers.map((userAgent) => ({ userAgent, allow: '/', disallow })),
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
