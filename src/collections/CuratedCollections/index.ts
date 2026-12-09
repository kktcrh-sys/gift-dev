import type { CollectionConfig } from 'payload'

import { slugField } from 'payload'

import { anyone } from '@/access/anyone'
import { hiddenUnlessContentEditor, isContentEditor } from '@/access/roles'
import { seoTab } from '@/fields/seo'
import {
  revalidateCuratedCollection,
  revalidateCuratedCollectionDelete,
} from '../hooks/revalidateCatalogue'

/** Curated groups such as "Diwali gifts". Shown at /collections/<slug>. */
export const CuratedCollections: CollectionConfig<'curated-collections'> = {
  slug: 'curated-collections',
  labels: { singular: 'Collection', plural: 'Collections' },
  access: {
    create: isContentEditor,
    delete: isContentEditor,
    read: anyone,
    update: isContentEditor,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    heroImage: true,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'featured', 'startDate', 'endDate'],
    hidden: hiddenUnlessContentEditor,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Collection',
          fields: [
            { name: 'description', type: 'textarea' },
            { name: 'heroImage', type: 'upload', relationTo: 'media' },
            {
              name: 'products',
              type: 'relationship',
              relationTo: 'products',
              hasMany: true,
              admin: { description: 'In the order they should appear.' },
            },
          ],
        },
        seoTab,
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Show on the home page.' },
    },
    {
      name: 'startDate',
      type: 'date',
      admin: { position: 'sidebar', description: 'Optional. Hidden before this date.' },
    },
    {
      name: 'endDate',
      type: 'date',
      admin: { position: 'sidebar', description: 'Optional. Hidden after this date.' },
    },
    slugField({ useAsSlug: 'title' }),
  ],
  hooks: {
    afterChange: [revalidateCuratedCollection],
    afterDelete: [revalidateCuratedCollectionDelete],
  },
}
