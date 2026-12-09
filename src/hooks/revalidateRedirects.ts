import type { CollectionAfterChangeHook } from 'payload'

import { revalidateEverywhere } from '@/lib/revalidate'

export const revalidateRedirects: CollectionAfterChangeHook = async ({ doc, req: { payload } }) => {
  payload.logger.info(`Revalidating redirects`)

  await revalidateEverywhere({ tags: ['redirects'] }, payload.logger)

  return doc
}
