import React from 'react'

import { cn } from '@/utilities/ui'

const rotations = (count: number) => Array.from({ length: count }, (_, i) => (360 / count) * i)

/**
 * Large, finely detailed rangoli mandala (drawn from /rangoli.svg, which is cached by the
 * browser). Decorative only: set colour and size with className, e.g. "size-96 text-marigold/40".
 */
export const Rangoli: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 1000 1000"
    aria-hidden
    focusable="false"
    className={cn('pointer-events-none select-none', className)}
  >
    <use href="/rangoli.svg#mandala" />
  </svg>
)

/** Tiny flower used beside headings. */
export const RangoliMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" aria-hidden focusable="false" className={cn('size-5', className)} fill="currentColor">
    {rotations(8).map((r) => (
      <ellipse key={r} cx="12" cy="5.5" rx="2.2" ry="4.5" transform={`rotate(${r} 12 12)`} opacity="0.85" />
    ))}
    <circle cx="12" cy="12" r="2.4" fill="#fffdf9" />
    <circle cx="12" cy="12" r="1.2" />
  </svg>
)
