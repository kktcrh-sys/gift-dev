import type { Access, CollectionConfig, Where } from 'payload'

import { hasRole, hiddenUnlessContentEditor, isContentEditor, STAFF_ROLES } from '@/access/roles'
import { link } from '@/fields/link'
import { BANNER_PLACEMENTS } from '@/lib/config'
import type { User } from '@/payload-types'
import { revalidateBanner, revalidateBannerDelete } from '../hooks/revalidateCatalogue'

/** The public only ever sees banners inside their start/end window. */
const staffOrActive: Access = ({ req }): boolean | Where => {
  if (hasRole(req.user as User | null, STAFF_ROLES)) return true
  const now = new Date().toISOString()
  return {
    and: [
      { or: [{ startDate: { exists: false } }, { startDate: { less_than_equal: now } }] },
      { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] },
    ],
  }
}

const placementLabels: Record<(typeof BANNER_PLACEMENTS)[number], string> = {
  homeHero: 'Home — hero (shows the newest one)',
  homeStrip: 'Home — strip below hero (not shown on the site yet)',
  listingTop: 'Top of category, collection and search pages',
}

export const Banners: CollectionConfig<'banners'> = {
  slug: 'banners',
  access: {
    create: isContentEditor,
    delete: isContentEditor,
    read: staffOrActive,
    update: isContentEditor,
  },
  admin: {
    useAsTitle: 'headline',
    defaultColumns: ['headline', 'placement', 'startDate', 'endDate'],
    hidden: hiddenUnlessContentEditor,
  },
  defaultSort: '-startDate',
  fields: [
    {
      name: 'headline',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'desktopImage',
          type: 'upload',
          relationTo: 'media',
          required: true,
          admin: { description: 'Wide image, about 1920×640.' },
        },
        {
          name: 'mobileImage',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Tall image, about 800×1000. Falls back to desktop.' },
        },
      ],
    },
    link({ appearances: false }),
    {
      name: 'placement',
      type: 'select',
      required: true,
      defaultValue: 'homeHero',
      index: true,
      options: BANNER_PLACEMENTS.map((value) => ({ value, label: placementLabels[value] })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'startDate',
      type: 'date',
      admin: { position: 'sidebar', description: 'Optional. Not shown before this date.' },
    },
    {
      name: 'endDate',
      type: 'date',
      admin: { position: 'sidebar', description: 'Optional. Not shown after this date.' },
    },
  ],
  hooks: {
    afterChange: [revalidateBanner],
    afterDelete: [revalidateBannerDelete],
  },
}
