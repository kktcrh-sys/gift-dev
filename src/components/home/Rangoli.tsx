import React from 'react'

import { cn } from '@/utilities/ui'

const rotations = (count: number) => Array.from({ length: count }, (_, i) => (360 / count) * i)

/** Large rangoli-style line art. Decorative only: set colour and size with className. */
export const Rangoli: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 200 200"
    aria-hidden
    focusable="false"
    className={cn('pointer-events-none select-none', className)}
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
  >
    <circle cx="100" cy="100" r="97" />
    <circle cx="100" cy="100" r="91" strokeDasharray="1 6" strokeLinecap="round" strokeWidth="2.5" />
    <circle cx="100" cy="100" r="84" />
    {rotations(24).map((r) => (
      <ellipse key={`o${r}`} cx="100" cy="62" rx="6.5" ry="17" transform={`rotate(${r} 100 100)`} />
    ))}
    {rotations(12).map((r) => (
      <rect
        key={`d${r}`}
        x="96.5"
        y="40"
        width="7"
        height="7"
        transform={`rotate(${r} 100 100) rotate(45 100 43.5)`}
      />
    ))}
    <circle cx="100" cy="100" r="50" />
    {rotations(8).map((r) => (
      <ellipse key={`p${r}`} cx="100" cy="76" rx="11" ry="24" transform={`rotate(${r} 100 100)`} />
    ))}
    {rotations(16).map((r) => (
      <circle key={`s${r}`} cx="100" cy="58" r="1.6" transform={`rotate(${r} 100 100)`} fill="currentColor" stroke="none" />
    ))}
    <circle cx="100" cy="100" r="24" />
    <circle cx="100" cy="100" r="12" />
    <circle cx="100" cy="100" r="3.5" fill="currentColor" stroke="none" />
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
