'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'

import { track } from '@/lib/analytics'
import { cn } from '@/utilities/ui'

type Chip = { id: number; name: string; href: string }
type Item = { id: number; categoryIds: number[]; card: React.ReactNode }

type Props = {
  chips: Chip[]
  items: Item[]
  limit: number
  allHref: string
  buttonClassName: string
}

const chipBase =
  'rounded-full border px-4 py-2 text-sm font-bold normal-case transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5 sm:py-2.5'
const chipOn = 'border-marigold bg-primary font-medium text-marigold-light'
const chipOff = 'border-marigold/40 bg-cream text-ink hover:text-primary'

/**
 * Category chips that filter the gift grid in place, without leaving the page. Without JS the
 * grid simply shows all gifts.
 */
export const CategoryFilterGrid: React.FC<Props> = ({
  chips,
  items,
  limit,
  allHref,
  buttonClassName,
}) => {
  const [selected, setSelected] = useState<number | null>(null)
  const chip = chips.find((c) => c.id === selected)
  const shown = (
    selected === null ? items : items.filter((item) => item.categoryIds.includes(selected))
  ).slice(0, limit)

  return (
    <>
      <div
        role="group"
        aria-label="Filter by category"
        className="-mt-8 mb-16 flex flex-wrap items-center justify-center gap-2.5 font-label text-[0.6875rem] tracking-[0.06em]"
      >
        <button
          type="button"
          aria-pressed={selected === null}
          onClick={() => setSelected(null)}
          className={cn(chipBase, selected === null ? chipOn : chipOff)}
        >
          All gifts
        </button>
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={selected === c.id}
            onClick={() => {
              setSelected(c.id)
              track('filter_use', {
                filter_type: 'home_category',
                filter_value: c.href.split('/').pop(),
              })
            }}
            className={cn(chipBase, selected === c.id ? chipOn : chipOff)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {shown.length > 0 ? (
          <ul className="mb-16 grid grid-cols-2 gap-3 sm:gap-8 lg:grid-cols-4">
            {shown.map((item) => (
              <li key={item.id}>{item.card}</li>
            ))}
          </ul>
        ) : (
          <p className="mb-16 text-center text-muted-foreground">
            No new gifts in {chip?.name ?? 'this category'} yet.
          </p>
        )}
      </div>

      <div className="text-center">
        <Link href={chip?.href ?? allHref} className={buttonClassName}>
          {chip ? `See all ${chip.name}` : 'See all gifts'} <ArrowRight className="size-4" />
        </Link>
      </div>
    </>
  )
}
