'use client'

import { ClipboardList } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { useEnquiryList } from './useEnquiryList'

/** Header link to the enquiry list, with the number of gifts in it. */
export const EnquiryBadge: React.FC = () => {
  const { count } = useEnquiryList()
  return (
    <Link
      href="/enquiry"
      aria-label={count ? `Enquiry, ${count} ${count === 1 ? 'gift' : 'gifts'}` : 'Enquiry'}
      className="relative inline-flex h-10 items-center gap-2 border border-marigold/50 bg-primary px-3 font-label text-xs font-semibold uppercase tracking-[0.06em] text-marigold-light transition-colors hover:bg-cocoa focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-full"
    >
      <ClipboardList className="size-4" aria-hidden />
      <span className="hidden sm:inline">Enquiry</span>
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-marigold text-[11px] font-semibold text-cocoa sm:static sm:size-auto sm:min-w-5 sm:px-1.5 sm:py-0.5"
        >
          {count}
        </span>
      )}
    </Link>
  )
}
