import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { hiddenUnlessContentEditor, isContentEditor } from '../access/roles'
import { slugField } from 'payload'
import { TAG_TYPES } from '@/lib/config'

/** Occasion / recipient / budget band filters. The slug is what appears in the URL (?occasion=diwali). */
export const Tags: CollectionConfig<'tags'> = {
  slug: 'tags',
  access: {
    create: isContentEditor,
    delete: isContentEditor,
    read: anyone,
    update: isContentEditor,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'type'],
    hidden: hiddenUnlessContentEditor,
  },
  defaultPopulate: {
    name: true,
    slug: true,
    type: true,
    image: true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      index: true,
      options: TAG_TYPES.map((value) => ({
        label: value === 'budget' ? 'Budget band' : value[0].toUpperCase() + value.slice(1),
        value,
      })),
    },
    slugField({
      useAsSlug: 'name',
      position: undefined,
    }),
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Optional photo for the occasion card on the home page.',
        condition: (data) => data?.type === 'occasion',
      },
    },
  ],
}
