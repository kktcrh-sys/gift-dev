import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  CONSENT_KEY,
  cleanParams,
  formatLead,
  getConsent,
  parseLead,
  redactSearch,
  setConsent,
  toItem,
} from '@/lib/analytics'

describe('analytics helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('builds GA4 items, leaving out prices that are on request', () => {
    expect(
      toItem({ id: 1, name: 'Dry fruit box', sku: 'DFB-1', priceMode: 'exact', price: 1299 }, 20),
    ).toEqual({ item_id: 'DFB-1', item_name: 'Dry fruit box', price: 1299, quantity: 20 })
    expect(
      toItem({ id: 7, name: 'Hamper', priceMode: 'onRequest', price: 999, category: 'Festive' }),
    ).toEqual({ item_id: 'id-7', item_name: 'Hamper', item_category: 'Festive' })
  })

  it('drops personal details and empty values but keeps item fields', () => {
    expect(
      cleanParams({
        name: 'Asha',
        phone: '98765 43210',
        email: 'a@b.in',
        customer_email: 'x',
        message: 'hi',
        company: 'Acme',
        item_name: 'Hamper',
        item_list_name: 'search',
        item_count: 2,
        sort: undefined,
      }),
    ).toEqual({ item_name: 'Hamper', item_list_name: 'search', item_count: 2 })
  })

  it('blanks emails and phone numbers out of search terms', () => {
    expect(redactSearch('diwali hamper')).toBe('diwali hamper')
    expect(redactSearch('asha@acme.in hamper')).toBe('[email] hamper')
    expect(redactSearch('call +91 98765 43210 now')).toBe('call [number] now')
    expect(redactSearch('box of 50')).toBe('box of 50')
  })

  it('formats and parses the lead cookie, rejecting anything else', () => {
    expect(parseLead(formatLead(3, 45))).toEqual({ item_count: 3, pieces: 45, with_gifts: true })
    expect(parseLead(formatLead(0, 0))).toEqual({ item_count: 0, pieces: 0, with_gifts: false })
    for (const bad of [undefined, '', 'x', '1-', '1-2-3', '<script>', '9999-1'])
      expect(parseLead(bad)).toBeNull()
  })

  it('remembers the consent choice and ignores junk', () => {
    expect(getConsent()).toBeNull()
    setConsent('granted')
    expect(window.localStorage.getItem(CONSENT_KEY)).toBe('granted')
    expect(getConsent()).toBe('granted')
    window.localStorage.setItem(CONSENT_KEY, 'maybe')
    expect(getConsent()).toBeNull()
  })

  it('treats blocked storage as "not chosen yet" and never throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(getConsent()).toBeNull()
    expect(() => setConsent('denied')).not.toThrow()
  })
})
