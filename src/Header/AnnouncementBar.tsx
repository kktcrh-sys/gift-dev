import { ArrowRight } from 'lucide-react'
import React from 'react'

import { whatsappHref } from '@/lib/contact'

type Props = { whatsappNumber?: string | null }

/** Thin navy strip above the header: what to expect, and a shortcut to the sales team. */
export const AnnouncementBar: React.FC<Props> = ({ whatsappNumber }) => {
  const whatsapp = whatsappHref(whatsappNumber, 'Hi, I would like help choosing gifts.')

  return (
    <div
      className="relative z-40 border-b border-gold/35 bg-midnight py-2.5 text-gold-light"
      data-analytics-location="announcement"
    >
      <div className="container grid grid-cols-1 items-center font-label text-[0.6875rem] uppercase tracking-[0.2em] md:grid-cols-[1fr_auto_1fr]">
        <span aria-hidden className="hidden md:block" />
        <p className="flex items-center justify-center gap-3 text-center font-medium">
          <span aria-hidden className="text-[0.5rem] text-gold">
            ✦
          </span>
          Bulk pricing · Personalisation · Quote by enquiry
          <span aria-hidden className="text-[0.5rem] text-gold">
            ✦
          </span>
        </p>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center justify-end gap-2 justify-self-end underline decoration-gold underline-offset-4 transition-colors hover:text-white md:inline-flex"
          >
            Talk to sales <ArrowRight className="size-3" aria-hidden />
          </a>
        )}
      </div>
    </div>
  )
}
