/**
 * GA4 is on only when NEXT_PUBLIC_GA_ENABLED=true and the measurement ID looks like a real one
 * (it goes into an inline script and a URL, so nothing else is accepted).
 */
const rawId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ''
export const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(rawId) ? rawId : undefined
export const GA_ENABLED = process.env.NEXT_PUBLIC_GA_ENABLED === 'true' && Boolean(GA_ID)
/** Sends events to GA4's DebugView (Admin → DebugView) instead of only the normal reports. */
export const GA_DEBUG = process.env.NEXT_PUBLIC_GA_DEBUG === 'true'

/** Every event the site sends. Names follow GA4's recommended events where one fits. */
export type AnalyticsEvent =
  | 'view_item'
  | 'view_item_list'
  | 'select_item'
  | 'search'
  | 'filter_use'
  | 'add_to_enquiry'
  | 'remove_from_enquiry'
  | 'view_enquiry_list'
  | 'enquiry_error'
  | 'generate_lead'
  | 'contact_whatsapp'
  | 'contact_call'
  | 'contact_email'

/** A gift in GA4's standard `items` shape, so GA's item reports work. */
export type AnalyticsItem = {
  item_id: string
  item_name: string
  item_category?: string
  price?: number
  quantity?: number
}

type ItemSource = {
  id: number
  name: string
  sku?: string | null
  priceMode?: string | null
  price?: number | null
  category?: string | null
}

export const CURRENCY = 'INR'

export function toItem(product: ItemSource, quantity?: number): AnalyticsItem {
  const item: AnalyticsItem = {
    item_id: product.sku || `id-${product.id}`,
    item_name: product.name,
  }
  if (product.category) item.item_category = product.category
  if (product.priceMode !== 'onRequest' && typeof product.price === 'number')
    item.price = product.price
  if (quantity) item.quantity = quantity
  return item
}

// Google's terms forbid personal data in analytics. Visitor details never reach these calls, but
// drop any such key anyway so a future mistake can't leak them. Item fields are allowed.
const PERSONAL = /name|phone|email|message|company/i
const ALLOWED = new Set(['item_name', 'item_list_name'])

export function cleanParams(params: Record<string, unknown> = {}): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([key, value]) => value !== undefined && (ALLOWED.has(key) || !PERSONAL.test(key)),
    ),
  )
}

/** Search boxes get whatever people type: blank out anything that looks like an email or phone. */
export const redactSearch = (term: string) =>
  term
    .replace(/\S+@\S+/g, '[email]')
    .replace(/\+?\d[\d\s().-]{6,}\d/g, '[number]')
    .slice(0, 100)

type Gtag = (command: string, name: string | Date, params?: Record<string, unknown>) => void
const gtag = (): Gtag | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { gtag?: Gtag }).gtag

/** Sends one GA4 event; does nothing when analytics is off or blocked. */
export function track(name: AnalyticsEvent, params?: Record<string, unknown>) {
  if (!GA_ENABLED) return
  try {
    gtag()?.('event', name, cleanParams(params))
  } catch {
    // analytics must never break the page
  }
}

/* ---------- Consent (Google Consent Mode v2) ---------- */

export type Consent = 'granted' | 'denied'
export const CONSENT_KEY = 'ga_consent'
export const CONSENT_EVENT = 'ga-consent-open'

/** The visitor's saved choice, or null if they haven't chosen (or storage is blocked). */
export function getConsent(): Consent | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export function setConsent(choice: Consent) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice)
  } catch {
    // the choice still applies to this visit
  }
  try {
    // Ads signals stay denied: the site runs no ads
    gtag()?.('consent', 'update', { analytics_storage: choice })
  } catch {
    // ignore
  }
}

/** Reopens the consent bar (footer "Cookie settings"). */
export const openConsent = () => window.dispatchEvent(new Event(CONSENT_EVENT))

/* ---------- Lead cookie: set by the enquiry action, read once on /thank-you ---------- */

export const LEAD_COOKIE = 'enquiry_sent'

export const formatLead = (itemCount: number, pieces: number) => `${itemCount}-${pieces}`

export function parseLead(value: string | undefined | null) {
  const match = value?.match(/^(\d{1,3})-(\d{1,7})$/)
  if (!match) return null
  const item_count = Number(match[1])
  return { item_count, pieces: Number(match[2]), with_gifts: item_count > 0 }
}
