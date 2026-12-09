'use client'

import React, { useEffect, useState, useSyncExternalStore } from 'react'

import { CONSENT_EVENT, getConsent, setConsent, type Consent } from '@/lib/analytics'

const CHANGED = 'ga-consent-changed'

const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGED, listener)
  return () => window.removeEventListener(CHANGED, listener)
}

const button =
  'inline-flex h-9 items-center justify-center border px-4 font-label text-[0.6875rem] font-semibold uppercase tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-full'

/**
 * Slim Accept/Decline bar for Google Analytics cookies. Shown until the visitor chooses; the
 * footer's "Cookie settings" reopens it. Until "Accept", GA stores no cookies.
 */
export const ConsentBanner: React.FC = () => {
  // 'server' while rendering on the server, so the bar never flashes for people who already chose
  const consent = useSyncExternalStore(subscribe, getConsent, () => 'server' as const)
  const [reopened, setReopened] = useState(false)

  useEffect(() => {
    const reopen = () => setReopened(true)
    window.addEventListener(CONSENT_EVENT, reopen)
    return () => window.removeEventListener(CONSENT_EVENT, reopen)
  }, [])

  if (!reopened && consent !== null) return null

  const choose = (choice: Consent) => {
    setConsent(choice)
    setReopened(false)
    window.dispatchEvent(new Event(CHANGED))
  }

  return (
    <div
      role="region"
      aria-label="Cookie choice"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-marigold/50 bg-cocoa text-ivory shadow-2xl"
    >
      <div className="container flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-normal leading-relaxed">
          We use Google Analytics cookies to see which gifts people like, so we can improve the
          catalogue. No personal details are shared.
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose('denied')}
            className={`${button} border-marigold/50 text-marigold-light hover:bg-white/10`}
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose('granted')}
            className={`${button} border-marigold bg-marigold text-cocoa hover:bg-marigold-light`}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
