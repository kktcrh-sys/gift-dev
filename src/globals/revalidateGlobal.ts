import type { GlobalAfterChangeHook } from 'payload'

import { revalidateEverywhere } from '@/lib/revalidate'

/** Globals are read through getCachedGlobal, which tags its cache `global_<slug>`. */
export const revalidateGlobal: GlobalAfterChangeHook = async ({
  doc,
  global,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating global ${global.slug}`)
    await revalidateEverywhere({ tags: [`global_${global.slug}`] }, payload.logger)
  }
  return doc
}
