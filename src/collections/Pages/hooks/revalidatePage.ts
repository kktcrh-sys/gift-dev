import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateEverywhere } from '@/lib/revalidate'

import type { Page } from '../../../payload-types'

const pathOf = (slug?: string | null) => (slug === 'home' ? '/' : `/${slug}`)

export const revalidatePage: CollectionAfterChangeHook<Page> = async ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    const paths: string[] = []

    if (doc._status === 'published') paths.push(pathOf(doc.slug))
    // If the page was previously published, the old path needs refreshing too
    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      paths.push(pathOf(previousDoc.slug))
    }

    if (paths.length) {
      paths.push('/sitemap.xml')
      payload.logger.info(`Revalidating page at ${paths.join(', ')}`)
      await revalidateEverywhere({ paths }, payload.logger)
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Page> = async ({
  doc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    await revalidateEverywhere({ paths: [pathOf(doc?.slug), '/sitemap.xml'] }, payload.logger)
  }

  return doc
}
