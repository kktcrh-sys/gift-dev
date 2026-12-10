import type { Metadata } from 'next'
import React from 'react'

import { EnquiryForm } from '@/components/enquiry/EnquiryForm'
import { getCachedGlobal } from '@/utilities/getGlobals'

export const metadata: Metadata = {
  title: 'Your enquiry list',
  description: 'Review your gifts and send us one enquiry. We reply with a quote.',
  robots: { index: false, follow: true },
}

export default async function EnquiryPage() {
  const settings = await getCachedGlobal('site-settings', 0)()

  return (
    <div className="container py-10 sm:py-14">
      <h1 className="text-4xl font-normal tracking-tight text-cocoa sm:text-5xl">
        Send an enquiry
      </h1>
      <p className="mt-3 max-w-2xl font-normal text-ink/75">
        Check your list, add your details and send. There is no payment on this website: our team
        replies with a quote.
      </p>
      <ol className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-3">
        {[
          ['1', 'Send your list', 'Tell us the gifts, quantities and your date.'],
          ['2', 'We prepare a quote', 'Our team checks options, personalisation and delivery.'],
          ['3', 'You confirm', 'We reply with your quote and the next steps.'],
        ].map(([n, title, body]) => (
          <li key={n} className="flex gap-3 rounded-2xl bg-blush/60 p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-ivory">
              {n}
            </span>
            <span>
              <span className="block font-semibold text-cocoa">{title}</span>
              <span className="block text-sm text-ink/75">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-10">
        <EnquiryForm
          whatsappNumber={settings.whatsappNumber}
          phone={settings.phone}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined}
        />
      </div>
    </div>
  )
}
