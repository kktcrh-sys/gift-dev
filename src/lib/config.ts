// Site-wide defaults that the client may want to change. Edit here, not in collections.

export const PRICE_MODES = ['exact', 'startingFrom', 'onRequest'] as const
export type PriceMode = (typeof PRICE_MODES)[number]

/** Brand name where SiteSettings can't be read (SEO defaults, link previews, admin title). */
export const BRAND_NAME = 'Tishya House'

/**
 * Link-preview image (made by scripts/og-screenshot.mjs). WhatsApp and others cache images by
 * address, so bump the version after replacing the file.
 */
export const OG_IMAGE_PATH = '/og-image.jpg?v=4'

/** priceMode a new product starts with. */
export const DEFAULT_PRICE_MODE: PriceMode = 'startingFrom'

/** Shown next to prices until SiteSettings.gstLabel is filled in. */
export const DEFAULT_GST_LABEL = 'incl. GST'

export const ROLES = ['owner', 'admin', 'editor', 'sales'] as const
export type Role = (typeof ROLES)[number]

export const TAG_TYPES = ['occasion', 'recipient', 'budget'] as const

export const ENQUIRY_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'] as const

export const BANNER_PLACEMENTS = ['homeHero', 'homeStrip', 'listingTop'] as const
