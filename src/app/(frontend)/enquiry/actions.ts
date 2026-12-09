'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'

import { formatLead, LEAD_COOKIE } from '@/lib/analytics'
import { sendEnquiryEmail } from '@/lib/enquiry/email'
import { processEnquiry } from '@/lib/enquiry/process'
import type { EnquiryState } from '@/lib/enquiry/schema'

const text = (data: FormData, key: string) => {
  const value = data.get(key)
  return typeof value === 'string' ? value : ''
}

export async function submitEnquiry(
  _previous: EnquiryState,
  data: FormData,
): Promise<EnquiryState> {
  const requestHeaders = await headers()
  const ip =
    requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    requestHeaders.get('x-real-ip') ||
    'unknown'

  let sourcePage = '/enquiry'
  try {
    const referer = requestHeaders.get('referer')
    if (referer) sourcePage = new URL(referer).pathname
  } catch {
    // keep the default
  }

  const result = await processEnquiry({
    fields: Object.fromEntries(
      ['name', 'phone', 'email', 'company', 'budget', 'dateNeeded', 'message', 'website'].map(
        (key) => [key, text(data, key)],
      ),
    ),
    itemsJson: text(data, 'items'),
    ip,
    sourcePage,
    turnstileToken: text(data, 'cf-turnstile-response') || undefined,
  })

  if (!result.ok) return result.state

  // The enquiry is saved; the email goes out after the visitor has been sent on
  if (result.id && result.enquiry) {
    const { id, enquiry, products } = result
    after(() => sendEnquiryEmail({ id, enquiry, products: products ?? [], sourcePage }))

    // Lets /thank-you report one `generate_lead` to analytics: counts only, never visitor details
    const pieces = enquiry.items.reduce((sum, item) => sum + item.quantity, 0)
    ;(await cookies()).set(LEAD_COOKIE, formatLead(enquiry.items.length, pieces), {
      path: '/thank-you',
      maxAge: 120,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })
  }
  redirect('/thank-you')
}
