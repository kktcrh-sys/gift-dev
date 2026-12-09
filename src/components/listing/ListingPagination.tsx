import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { listingQuery, type ListingParams } from '@/lib/catalogue'
import { cn } from '@/utilities/ui'

type Props = { basePath: string; params: ListingParams; page: number; totalPages: number }

const item =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-border px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring'

/** Link-based pages (no JavaScript), keeping the visitor's filters in every link. */
export const ListingPagination: React.FC<Props> = ({ basePath, params, page, totalPages }) => {
  if (totalPages <= 1) return null
  const href = (p: number) => `${basePath}${listingQuery(params, { page: p })}`

  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )

  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev" className={item} aria-label="Previous page">
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      )}
      {numbers.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && p - numbers[i - 1] > 1 && <span aria-hidden>…</span>}
          <Link
            href={href(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              item,
              p === page ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
            )}
          >
            {p}
          </Link>
        </React.Fragment>
      ))}
      {page < totalPages && (
        <Link href={href(page + 1)} rel="next" className={item} aria-label="Next page">
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </nav>
  )
}
