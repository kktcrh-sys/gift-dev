import type { ServerProps, Where } from 'payload'

import Link from 'next/link'
import React from 'react'

/**
 * Top of the admin dashboard: what needs attention today.
 * Reads with the signed-in user's rights, so sales only see what they may see.
 */
export default async function DashboardAlerts({ payload, user }: ServerProps) {
  if (!user) return null

  const count = async (collection: 'enquiries' | 'products', where: Where) => {
    try {
      const { totalDocs } = await payload.count({ collection, where, user, overrideAccess: false })
      return totalDocs
    } catch {
      return null // no rights for this collection
    }
  }

  const [newEnquiries, drafts, noImage] = await Promise.all([
    count('enquiries', { status: { equals: 'new' } }),
    count('products', { _status: { equals: 'draft' } }),
    count('products', { images: { exists: false } }),
  ])

  const cards = [
    {
      label: 'New enquiries',
      value: newEnquiries,
      href: '/admin/collections/enquiries?where[status][equals]=new',
      hint: 'Waiting for someone to contact them',
    },
    {
      label: 'Products waiting to be published',
      value: drafts,
      href: '/admin/collections/products?where[_status][equals]=draft',
      hint: 'Saved as draft, not on the shop yet',
    },
    {
      label: 'Products without a photo',
      value: noImage,
      href: '/admin/collections/products?where[images][exists]=false',
      hint: 'Shoppers see a placeholder',
    },
  ].filter((card) => card.value !== null)

  if (!cards.length) return null

  return (
    <ul
      aria-label="Needs attention"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))',
        gap: '1rem',
        margin: '0 0 2rem',
        padding: 0,
        listStyle: 'none',
      }}
    >
      {cards.map((card) => (
        <li key={card.label}>
          <Link
            href={card.href}
            style={{
              display: 'block',
              padding: '1rem',
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 8,
              textDecoration: 'none',
              color: 'inherit',
              background: card.value ? 'var(--theme-elevation-50)' : undefined,
            }}
          >
            <strong style={{ fontSize: '1.75rem', display: 'block' }}>{card.value}</strong>
            <span style={{ fontWeight: 600 }}>{card.label}</span>
            <span style={{ display: 'block', fontSize: '0.8rem', opacity: 0.7 }}>{card.hint}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
