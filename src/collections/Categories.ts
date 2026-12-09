import type { CollectionConfig } from 'payload'

import { anyone } from '../access/anyone'
import { hiddenUnlessContentEditor, isContentEditor } from '../access/roles'
import { slugField } from 'payload'
import { revalidateCategory, revalidateCategoryDelete } from './hooks/revalidateCatalogue'

// `parent` and `breadcrumbs` are added by the nested-docs plugin (plugins/index.ts)
export const Categories: CollectionConfig<'categories'> = {
  slug: 'categories',
  access: {
    create: isContentEditor,
    delete: isContentEditor,
    read: anyone,
    update: isContentEditor,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'parent', 'sortOrder'],
    hidden: hiddenUnlessContentEditor,
  },
  defaultSort: 'sortOrder',
  defaultPopulate: {
    name: true,
    slug: true,
    image: true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    slugField({
      useAsSlug: 'name',
      position: undefined,
    }),
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Lower numbers show first.',
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    afterChange: [revalidateCategory],
    afterDelete: [revalidateCategoryDelete],
  },
}
