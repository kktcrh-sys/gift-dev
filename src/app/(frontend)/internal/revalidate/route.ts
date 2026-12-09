import { timingSafeEqual } from 'node:crypto'

import { applyRevalidation, type Revalidation } from '@/lib/revalidate'

export const dynamic = 'force-dynamic'

const MAX_ITEMS = 50

const safeEqual = (a: string, b: string) => {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

const strings = (value: unknown, valid: (item: string) => boolean): string[] | null => {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > MAX_ITEMS) return null
  return value.every((item) => typeof item === 'string' && item.length <= 200 && valid(item))
    ? (value as string[])
    : null
}

const isPath = (item: string) => item.startsWith('/') && !item.includes('..') && !item.includes('?')
const isTag = (item: string) => /^[A-Za-z0-9_:-]{1,100}$/.test(item)

/**
 * Lets the admin app refresh this deployment's cache after content changes.
 * Authenticated with a shared secret; answers 404 when no secret is configured.
 */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) return new Response('Not found', { status: 404 })

  const header = request.headers.get('authorization') ?? ''
  if (!header.startsWith('Bearer ') || !safeEqual(header.slice(7), secret)) {
    return new Response('Unauthorized', { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return new Response('Bad request', { status: 400 })
  }

  const paths = strings(body.paths, isPath)
  const pagePaths = strings(body.pagePaths, isPath)
  const tags = strings(body.tags, isTag)
  if (!paths || !pagePaths || !tags) return new Response('Bad request', { status: 400 })

  const targets: Revalidation = { paths, pagePaths, tags }
  applyRevalidation(targets)
  return Response.json({ ok: true, ...targets })
}
