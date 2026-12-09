import { draftMode } from 'next/headers'
import Script from 'next/script'
import React from 'react'

import { CONSENT_KEY, GA_DEBUG, GA_ENABLED, GA_ID } from '@/lib/analytics'
import { AnalyticsClient } from './AnalyticsClient'

/**
 * Google Analytics 4 with Google Consent Mode v2. Until the visitor accepts, GA gets cookieless,
 * anonymous pings only. The setup runs inline while the page loads so the consent default is
 * queued before any event. Page views are automatic (GA's "browser history" page changes).
 */
export async function Analytics() {
  // Staff previewing drafts (admin Live Preview) are not visitors
  if (!GA_ENABLED || (await draftMode()).isEnabled) return null

  const config = JSON.stringify(GA_DEBUG ? { debug_mode: true } : {})
  const init = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});
try{if(localStorage.getItem('${CONSENT_KEY}')==='granted')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}
gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)},${config});`

  return (
    <>
      <script id="ga4-init" dangerouslySetInnerHTML={{ __html: init }} />
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <AnalyticsClient />
    </>
  )
}
