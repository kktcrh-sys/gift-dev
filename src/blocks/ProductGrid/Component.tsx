import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload, type Where } from 'payload'
import React from 'react'

import type { Product, ProductGridBlock as ProductGridBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { docPath } from '@/utilities/docPath'

const idOf = (value: number | { id: number } | null | undefined) =>
  typeof value === 'object' ? value?.id : value

// Basic grid; the full product card (price display, enquiry button) comes in phase 2.
export const ProductGridBlock: React.FC<ProductGridBlockProps> = async (props) => {
  const { heading, source, limit } = props
  const payload = await getPayload({ config: configPromise })

  let products: Product[] = []

  if (source === 'selection') {
    products = (props.products ?? []).filter((p): p is Product => typeof p === 'object')
  } else {
    let where: Where | undefined
    if (source === 'category') where = { categories: { in: [idOf(props.category)] } }
    if (source === 'collection') {
      const collectionId = idOf(props.collection)
      const collection = collectionId
        ? await payload.findByID({
            collection: 'curated-collections',
            id: collectionId,
            depth: 0,
            select: { products: true },
            overrideAccess: false,
          })
        : null
      where = { id: { in: (collection?.products ?? []).map(idOf) } }
    }
    const result = await payload.find({
      collection: 'products',
      where,
      limit: limit ?? 8,
      sort: '-createdAt',
      depth: 1,
      overrideAccess: false,
    })
    products = result.docs
  }

  if (products.length === 0) return null

  return (
    <section className="container">
      {heading && <h2 className="text-2xl font-semibold mb-6">{heading}</h2>}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => {
          const image = product.images?.[0]
          return (
            <li
              key={product.id}
              className="border border-border rounded-lg overflow-hidden bg-card"
            >
              <Link href={docPath('products', product.slug)} className="block">
                {image && typeof image === 'object' && <Media resource={image} size="25vw" />}
                <span className="block p-3">{product.name}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
