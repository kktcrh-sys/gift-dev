import { waitUntil } from '@vercel/functions'
import { revalidatePath, revalidateTag } from 'next/cache'

/**
 * What to refresh after content changes.
 * paths: exact URLs. pagePaths: dynamic route patterns such as /category/[slug]. tags: cache tags.
 */
export type Revalidation = { paths?: string[]; pagePaths?: string[]; tags?: string[] }

/** Refresh this deployment's cache. */
export const applyRevalidation = ({ paths = [], pagePaths = [], tags = [] }: Revalidation) => {
  paths.forEach((path) => revalidatePath(path))
  pagePaths.forEach((path) => revalidatePath(path, 'page'))
  tags.forEach((tag) => revalidateTag(tag, 'max'))
}

type Logger = { info: (msg: string) => void; warn: (msg: string) => void }

/**
 * Refresh this deployment and, when the site is a separate deployment, the shop too.
 * The shop's cache lives in its own deployment, so the admin app calls its
 * /internal/revalidate route (see src/app/(frontend)/internal/revalidate/route.ts).
 */
export async function revalidateEverywhere(targets: Revalidation, logger: Logger) {
  try {
    applyRevalidation(targets)
  } catch (error) {
    // Next refuses revalidation while a page is rendering. That happens when opening "Create new" on a
    // product (the admin saves an empty draft during render). The draft isn't public, so nothing needs
    // refreshing, and the save must not fail because of it.
    logger.warn(
      `Skipped cache refresh: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`,
    )
    return
  }

  const url = process.env.SITE_REVALIDATE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return

  // Runs after the admin has answered, so the editor isn't kept waiting on the shop.
  waitUntil(
    (async () => {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
          body: JSON.stringify(targets),
          signal: AbortSignal.timeout(5000),
        })
        if (!response.ok) logger.warn(`Shop revalidation answered ${response.status}`)
      } catch (error) {
        // The change is saved either way; the shop catches up on its next scheduled refresh
        logger.warn(
          `Shop revalidation failed: ${error instanceof Error ? error.message : String(error)}`,
        )
      }
    })(),
  )
}
