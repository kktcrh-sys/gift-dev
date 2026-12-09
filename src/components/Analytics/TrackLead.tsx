'use client'

import { useEffect } from 'react'

import { LEAD_COOKIE, parseLead, track } from '@/lib/analytics'

/**
 * Reports `generate_lead` once, only when the enquiry action has just saved an enquiry (it sets a
 * 2-minute cookie). Refreshing /thank-you or visiting it directly sends nothing.
 */
export const TrackLead: React.FC = () => {
  useEffect(() => {
    const raw = document.cookie
      .split('; ')
      .find((part) => part.startsWith(`${LEAD_COOKIE}=`))
      ?.slice(LEAD_COOKIE.length + 1)
    const lead = parseLead(raw)
    document.cookie = `${LEAD_COOKIE}=; Max-Age=0; Path=/thank-you`
    if (lead) track('generate_lead', lead)
  }, [])
  return null
}
