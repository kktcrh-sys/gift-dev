'use client'

import { Check, Plus } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { CURRENCY, toItem, track } from '@/lib/analytics'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/utilities/ui'
import { useEnquiryList, type EnquiryItem } from './useEnquiryList'

type Props = {
  product: Omit<EnquiryItem, 'quantity'> & { moq?: number | null }
  className?: string
}

export const AddToEnquiryButton: React.FC<Props> = ({ product, className }) => {
  const { has, add } = useEnquiryList()
  const added = has(product.productId)
  const { moq, ...item } = product

  if (added) {
    return (
      <div
        className={cn('flex items-center justify-between gap-2 text-sm', className)}
        role="status"
      >
        <span className="inline-flex items-center gap-1.5 font-medium text-primary">
          <Check className="size-4" aria-hidden /> In your list
        </span>
        <Link href="/enquiry" className="underline underline-offset-2 hover:no-underline">
          View list
        </Link>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        add({ ...item, quantity: moq || 1 })
        track('add_to_enquiry', {
          currency: CURRENCY,
          items: [toItem({ id: item.productId, name: item.name, sku: item.sku }, moq || 1)],
        })
      }}
      className={cn(
        buttonVariants({ variant: 'outline', size: 'sm' }),
        'h-auto min-h-9 w-full whitespace-normal px-2 py-2 text-center text-xs leading-tight sm:text-sm',
        className,
      )}
    >
      <Plus className="hidden size-4 sm:block" aria-hidden />
      <span className="sm:hidden">Add to enquiry</span>
      <span className="hidden sm:inline">Add to enquiry list</span>
    </button>
  )
}
