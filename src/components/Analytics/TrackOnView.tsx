'use client'

import { useEffect, useRef } from 'react'

import { track, type AnalyticsEvent } from '@/lib/analytics'

/** Fires one event when this renders (product views, listing views, searches). */
export const TrackOnView: React.FC<{ event: AnalyticsEvent; params?: Record<string, unknown> }> = ({
  event,
  params,
}) => {
  // Guards against a second run of the same mount (React's development double-mount)
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    track(event, params)
    // Once per page view: params are plain data from the server
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}
