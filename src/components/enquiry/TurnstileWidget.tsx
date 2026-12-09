'use client'

import Script from 'next/script'
import React, { useEffect, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string
      remove: (id: string) => void
    }
  }
}

/** Cloudflare Turnstile box. Adds a `cf-turnstile-response` field to the surrounding form. */
export const TurnstileWidget: React.FC<{ siteKey: string }> = ({ siteKey }) => {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let widgetId: string | undefined
    const tryRender = () => {
      if (widgetId || !container.current || !window.turnstile) return
      widgetId = window.turnstile.render(container.current, { sitekey: siteKey })
    }
    tryRender()
    const timer = window.setInterval(tryRender, 300)
    return () => {
      window.clearInterval(timer)
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [siteKey])

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
      />
      <div ref={container} />
    </>
  )
}
