'use client'

import { useEffect } from 'react'

import { useEnquiryList } from './useEnquiryList'

/** Empties the list once the thank-you page shows, i.e. after the enquiry was saved. */
export const ClearEnquiryList: React.FC = () => {
  const { clear } = useEnquiryList()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => clear(), [])
  return null
}
