'use client'

import React from 'react'

import { GA_ENABLED, openConsent } from '@/lib/analytics'

/** Footer link that reopens the analytics cookie choice. Hidden while analytics is off. */
export const CookieSettingsButton: React.FC<{ className?: string }> = ({ className }) =>
  GA_ENABLED ? (
    <button type="button" onClick={openConsent} className={className}>
      Cookie settings
    </button>
  ) : null
