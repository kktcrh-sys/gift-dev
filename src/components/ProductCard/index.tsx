import { Gift } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Product } from '@/payload-types'

import { AddToEnquiryButton } from '@/components/enquiry/AddToEnquiryButton'
import { Media } from '@/components/Media'
import { PriceDisplay } from '@/components/PriceDisplay'
import type { DemoProduct } from '@/lib/demoContent'
import { docPath } from '@/utilities/docPath'

type Props = {
  product?: Pick<
    Product,
    'id' | 'name' | 'slug' | 'sku' | 'images' | 'priceMode' | 'price' | 'shortDescription' | 'moq'
  >
  demo?: DemoProduct
  gstLabel?: string | null
}

/** Neutral panel with a gift icon, used while a product has no photo (and for sample content). */
const Placeholder: React.FC = () => (
  <div
    aria-hidden
    className="flex h-full w-full items-center justify-center bg-linear-to-br from-secondary to-accent"
  >
    <Gift className="size-10 text-marigold-text/50" strokeWidth={1} />
  </div>
)

export const ProductCard: React.FC<Props> = ({ product, demo, gstLabel }) => {
  const name = product?.name ?? demo?.name ?? ''
  const blurb = product?.shortDescription ?? demo?.blurb
  const moq = product?.moq ?? demo?.moq
  const image = product?.images?.[0]
  const hasImage = image && typeof image === 'object'
  const thumbnail = hasImage ? (image.sizes?.thumbnail?.url ?? image.url ?? null) : null

  const body = (
    <>
      <div className="relative mb-4 aspect-square overflow-hidden border border-marigold/30 bg-muted rounded-xl">
        {hasImage ? (
          <Media
            resource={image}
            fill
            size="(min-width: 1024px) 25vw, 50vw"
            imgClassName="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <Placeholder />
        )}
        {moq ? (
          <span className="absolute left-3 top-3 border border-marigold/50 bg-cocoa px-2.5 py-1 font-label text-[0.6875rem] font-semibold uppercase tracking-wider text-marigold-light rounded-full">
            Min. order {moq}
          </span>
        ) : null}
        {demo && (
          <span className="absolute bottom-3 right-3 border border-marigold/40 bg-ivory/95 px-2 py-0.5 font-label text-[11px] uppercase tracking-wider text-marigold-text rounded-full">
            Sample
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        {product?.sku && (
          <p className="font-label text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-marigold-text">
            {product.sku}
          </p>
        )}
        <h3 className="font-heading text-lg font-medium leading-snug text-cocoa transition-colors group-hover:text-primary sm:text-xl">
          {name}
        </h3>
        {blurb && (
          <p className="line-clamp-2 text-xs font-normal leading-relaxed text-ink/70 sm:text-sm">
            {blurb}
          </p>
        )}
        <div className="mt-auto border-t border-marigold/30 pt-3 pb-1">
          <PriceDisplay
            priceMode={product?.priceMode ?? demo?.priceMode}
            price={product?.price ?? demo?.price}
            gstLabel={gstLabel}
            className="text-sm sm:text-base"
          />
        </div>
      </div>
    </>
  )

  return (
    <article
      className="deckle group flex h-full flex-col p-3 transition duration-300 focus-within:shadow-md hover:-translate-y-1 hover:shadow-md sm:p-5"
      // Read by the analytics click listener (select_item)
      data-item-id={product ? product.sku || `id-${product.id}` : undefined}
      data-item-name={product?.name}
    >
      {product?.slug ? (
        <Link
          href={docPath('products', product.slug)}
          className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-ring"
        >
          {body}
        </Link>
      ) : (
        <div className="flex flex-1 flex-col">{body}</div>
      )}
      {product && (
        <div className="pt-3">
          <AddToEnquiryButton
            product={{
              productId: product.id,
              name: product.name,
              slug: product.slug ?? '',
              sku: product.sku,
              imageUrl: thumbnail,
              moq: product.moq,
            }}
          />
        </div>
      )}
    </article>
  )
}
