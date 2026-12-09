'use client'

import { useSyncExternalStore } from 'react'

import { CURRENCY, toItem, track } from '@/lib/analytics'
import { MAX_QUANTITY } from '@/lib/enquiry/schema'

export type EnquiryItem = {
  productId: number
  name: string
  slug: string
  sku?: string
  imageUrl?: string | null
  quantity: number
}

const KEY = 'gift-enquiry-list-v1'
const EMPTY: EnquiryItem[] = []

let items: EnquiryItem[] | null = null
const listeners = new Set<() => void>()

const clampQuantity = (value: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.floor(Number(value)) || 1))

/** Whatever is in storage is untrusted: keep only well-formed items. */
const sanitize = (value: unknown): EnquiryItem[] =>
  Array.isArray(value)
    ? value.flatMap((entry) => {
        const e = entry as Partial<EnquiryItem> | null
        if (
          !e ||
          !Number.isInteger(e.productId) ||
          typeof e.name !== 'string' ||
          typeof e.slug !== 'string'
        )
          return []
        return [
          {
            productId: e.productId as number,
            name: e.name.slice(0, 200),
            slug: e.slug.slice(0, 200),
            sku: typeof e.sku === 'string' ? e.sku.slice(0, 80) : undefined,
            imageUrl: typeof e.imageUrl === 'string' ? e.imageUrl : null,
            quantity: clampQuantity(e.quantity ?? 1),
          },
        ]
      })
    : []

/** Storage can be blocked (private windows, strict settings): the list then lives in memory. */
function load(): EnquiryItem[] {
  if (items) return items
  try {
    const raw = window.localStorage.getItem(KEY)
    items = raw ? sanitize(JSON.parse(raw)) : []
  } catch {
    items = []
  }
  return items
}

function commit(next: EnquiryItem[]) {
  items = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // keep the in-memory copy
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab changed the list
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      items = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** Number of gifts in the list, read straight from storage (safe inside a mount effect). */
export const enquiryListSize = () => load().length

export function useEnquiryList() {
  const list = useSyncExternalStore(subscribe, load, () => EMPTY)

  return {
    items: list,
    count: list.length,
    has: (productId: number) => list.some((item) => item.productId === productId),
    add: (item: Omit<EnquiryItem, 'quantity'> & { quantity?: number }) => {
      if (load().some((existing) => existing.productId === item.productId)) return
      commit([...load(), { ...item, quantity: clampQuantity(item.quantity ?? 1) }])
    },
    remove: (productId: number) => {
      const removed = load().find((item) => item.productId === productId)
      commit(load().filter((item) => item.productId !== productId))
      if (removed)
        track('remove_from_enquiry', {
          currency: CURRENCY,
          items: [
            toItem(
              { id: removed.productId, name: removed.name, sku: removed.sku },
              removed.quantity,
            ),
          ],
        })
    },
    setQuantity: (productId: number, quantity: number) =>
      commit(
        load().map((item) =>
          item.productId === productId ? { ...item, quantity: clampQuantity(quantity) } : item,
        ),
      ),
    clear: () => commit([]),
  }
}
