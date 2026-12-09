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
      <h1 className="text-4xl font-normal tracking-tight text-midnight sm:text-5xl">
        Send an enquiry
      </h1>
      <p className="mt-3 max-w-2xl font-light text-ink/75">
        Check your list, add your details and send. There is no payment on this website: our team
        replies with a quote.
      </p>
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
