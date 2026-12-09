import React from 'react'

import { DEFAULT_GST_LABEL, type PriceMode } from '@/lib/config'
import { cn } from '@/utilities/ui'

const rupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

type Props = {
  priceMode?: PriceMode | null
  price?: number | null
  gstLabel?: string | null
  className?: string
}

/**
 * "₹1,499", "Starting from ₹1,499" or "Price on request", per the product's priceMode.
 * Prices are shown with the GST label (SiteSettings.gstLabel) next to them.
 */
export const PriceDisplay: React.FC<Props> = ({ priceMode, price, gstLabel, className }) => {
  if (priceMode === 'onRequest' || price === null || price === undefined) {
    return (
      <p className={cn('font-heading text-lg font-semibold text-primary', className)}>
        Price on request
      </p>
    )
  }

  const amount = `₹${rupees.format(price)}`

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-1.5', className)}>
      {priceMode === 'startingFrom' && (
        <span className="text-xs text-muted-foreground">Starting from</span>
      )}
      <span className="font-heading text-xl font-semibold text-primary">{amount}</span>
      <span className="text-xs text-muted-foreground">{gstLabel || DEFAULT_GST_LABEL}</span>
    </p>
  )
}
