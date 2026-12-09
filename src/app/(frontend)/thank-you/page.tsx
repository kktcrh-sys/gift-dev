import { buttonVariants } from '@/components/ui/button-variants'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { TrackLead } from '@/components/Analytics/TrackLead'
import { ClearEnquiryList } from '@/components/enquiry/ClearEnquiryList'
import { whatsappHref } from '@/lib/contact'
import { getCachedGlobal } from '@/utilities/getGlobals'

export const metadata: Metadata = {
  title: 'Thank you',
  robots: { index: false, follow: false },
}

export default async function ThankYouPage() {
  const settings = await getCachedGlobal('site-settings', 0)()
  const whatsapp = whatsappHref(
    settings.whatsappNumber,
    'Hi, I just sent an enquiry on your website.',
  )

  return (
    <div className="container py-16 sm:py-24">
      <ClearEnquiryList />
      <TrackLead />
      <div className="mx-auto max-w-xl text-center">
        <CheckCircle2 className="mx-auto size-12 text-marigold-text" strokeWidth={1} aria-hidden />
        <h1 className="mt-5 text-4xl font-normal tracking-tight text-cocoa sm:text-5xl">
          Thank you, we have your enquiry
        </h1>
        <p className="mt-3 font-normal text-ink/75">
          Our team will look through it and reply with a quote. Your gift list has been cleared,
          ready for next time.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants()}>
            Back to the gifts
          </Link>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'outline' })}
            >
              <MessageCircle className="size-4" aria-hidden /> Message us on WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
