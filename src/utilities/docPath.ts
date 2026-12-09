import type { CollectionSlug } from 'payload'

/** Public URL prefix for each collection that has its own pages on the site. */
export const collectionPathPrefix = {
  pages: '',
  products: '/products',
  'curated-collections': '/collections',
  categories: '/category',
} as const satisfies Partial<Record<CollectionSlug, string>>

export type LinkableCollection = keyof typeof collectionPathPrefix

export const linkableCollections = Object.keys(collectionPathPrefix) as LinkableCollection[]

export const docPath = (collection: LinkableCollection, slug?: string | null): string => {
  if (collection === 'pages' && (!slug || slug === 'home')) return '/'
  return `${collectionPathPrefix[collection]}/${slug ?? ''}`
}
