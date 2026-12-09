'use client'

import { useEffect } from 'react'

import { track } from '@/lib/analytics'
import { ConsentBanner } from './ConsentBanner'

/** Where a contact link sits, for `link_location`. Marked spots win, then the page type. */
function linkLocation(link: Element) {
  const marked = link.closest<HTMLElement>('[data-analytics-location]')
  if (marked) return marked.dataset.analyticsLocation
  if (link.closest('footer')) return 'footer'
  if (link.closest('header')) return 'header'
  const path = location.pathname
  if (path === '/') return 'home'
  if (path.startsWith('/products/')) return 'product'
  if (path.startsWith('/enquiry')) return 'enquiry'
  if (path.startsWith('/thank-you')) return 'thank_you'
  return 'listing'
}

/**
 * One click listener for the whole site: WhatsApp, phone and email links and gift-card clicks are
 * reported without extra code on each link.
 */
export const AnalyticsClient: React.FC = () => {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a')
      if (!link) return
      const href = link.getAttribute('href') ?? ''
      const where = { link_location: linkLocation(link), page: location.pathname }
      if (href.startsWith('https://wa.me/')) return track('contact_whatsapp', where)
      if (href.startsWith('tel:')) return track('contact_call', where)
      if (href.startsWith('mailto:')) return track('contact_email', where)

      const card = link.closest<HTMLElement>('[data-item-id]')
      if (card?.dataset.itemId) {
        track('select_item', {
          item_list_name:
            link.closest<HTMLElement>('[data-list-name]')?.dataset.listName ?? 'other',
          items: [{ item_id: card.dataset.itemId, item_name: card.dataset.itemName }],
        })
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return <ConsentBanner />
}
