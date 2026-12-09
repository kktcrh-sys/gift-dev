import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { revalidateEverywhere } from '@/lib/revalidate'
import { docPath, type LinkableCollection } from '@/utilities/docPath'

// Listing pages show products, categories, collections and banners, so any of
// them changing refreshes the listings as well as the doc's own page.
const LISTING_ROUTES = ['/category/[slug]', '/collections/[slug]', '/search'] as const

type SluggedDoc = { slug?: string | null; _status?: 'draft' | 'published' | null }

const refresh = (req: PayloadRequest, paths: string[], tags: string[] = []) => {
  if (req.context.disableRevalidate) return
  // The sitemap lists published products, categories and collections, so it refreshes too
  const unique = [...new Set([...paths, '/sitemap.xml', '/llms.txt', '/llms-full.txt'])]
  req.payload.logger.info(`Revalidating ${unique.join(', ')}`)
  return revalidateEverywhere(
    { paths: unique, pagePaths: [...LISTING_ROUTES], tags },
    req.payload.logger,
  )
}

/** Builds afterChange/afterDelete hooks for a collection whose docs have their own page. */
const forCollection = (collection: LinkableCollection | null, tags: string[] = []) => {
  const pathsFor = (doc?: SluggedDoc | null) =>
    collection && doc?.slug ? [docPath(collection, doc.slug)] : []

  const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
    const current = doc as SluggedDoc
    const previous = previousDoc as SluggedDoc | undefined
    // Drafts of versioned collections don't change the public site
    const wasPublic = previous && previous._status !== 'draft'
    const isPublic = current._status !== 'draft'
    if (!isPublic && !wasPublic) return doc
    await refresh(req, ['/', ...pathsFor(current), ...(wasPublic ? pathsFor(previous) : [])], tags)
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
    await refresh(req, ['/', ...pathsFor(doc as SluggedDoc)], tags)
    return doc
  }

  return { afterChange, afterDelete }
}

const products = forCollection('products')
export const revalidateProduct = products.afterChange
export const revalidateProductDelete = products.afterDelete

const categories = forCollection('categories')
export const revalidateCategory = categories.afterChange
export const revalidateCategoryDelete = categories.afterDelete

const curated = forCollection('curated-collections')
export const revalidateCuratedCollection = curated.afterChange
export const revalidateCuratedCollectionDelete = curated.afterDelete

const banners = forCollection(null)
export const revalidateBanner = banners.afterChange
export const revalidateBannerDelete = banners.afterDelete
