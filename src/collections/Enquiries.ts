import type { CollectionConfig, FieldHook } from 'payload'

import { isOwner, isOwnerField, isStaff } from '@/access/roles'
import { ENQUIRY_STATUSES } from '@/lib/config'

const statusLabels: Record<(typeof ENQUIRY_STATUSES)[number], string> = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
}

/** "3 gifts, 120 pcs" for the list, so sales can tell enquiries apart without opening each one. */
const summariseItems: FieldHook = ({ data }) => {
  const items = (data?.items ?? []) as { quantity?: number }[]
  if (!items.length) return 'No gifts listed'
  const pieces = items.reduce((sum, item) => sum + (item.quantity ?? 0), 0)
  return `${items.length} ${items.length === 1 ? 'gift' : 'gifts'}, ${pieces} pcs`
}

/**
 * Customer enquiries (contains PII). There is no public API access at all:
 * the site's enquiry server action creates them with overrideAccess after
 * Turnstile, rate limiting and validation (phase 3).
 */
export const Enquiries: CollectionConfig<'enquiries'> = {
  slug: 'enquiries',
  access: {
    create: isStaff, // staff can log phone/WhatsApp enquiries by hand
    read: isStaff,
    update: isStaff,
    delete: isOwner,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: [
      'name',
      'company',
      'phone',
      'itemsSummary',
      'status',
      'assignedTo',
      'createdAt',
    ],
    listSearchableFields: ['name', 'email', 'phone', 'company'],
  },
  defaultSort: '-createdAt',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'company', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'phone', type: 'text', required: true },
        { name: 'email', type: 'email' },
      ],
    },
    {
      name: 'itemsSummary',
      label: 'Gifts asked about',
      type: 'text',
      virtual: true,
      hooks: { afterRead: [summariseItems] },
      admin: { hidden: true },
    },
    {
      name: 'items',
      label: 'Gifts asked about (with quantity)',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'product', type: 'relationship', relationTo: 'products', required: true },
            { name: 'quantity', type: 'number', required: true, min: 1 },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'budget', type: 'text' },
        { name: 'dateNeeded', type: 'date' },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'sourcePage',
      type: 'text',
      admin: { readOnly: true, description: 'Page the enquiry was sent from.' },
    },
    {
      // A one-way fingerprint of the sender's IP address (never the address itself). The public
      // site uses it to limit how many enquiries one visitor can send per hour.
      name: 'ipHash',
      type: 'text',
      access: { read: isOwnerField, create: () => false, update: () => false },
      admin: { hidden: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: ENQUIRY_STATUSES.map((value) => ({ value, label: statusLabels[value] })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Staff only. Never shown to the customer.' },
    },
  ],
  timestamps: true,
}
