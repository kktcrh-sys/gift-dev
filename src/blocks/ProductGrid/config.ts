import type { Block } from 'payload'

export const ProductGrid: Block = {
  slug: 'productGrid',
  interfaceName: 'ProductGridBlock',
  labels: { singular: 'Product grid', plural: 'Product grids' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'latest',
      options: [
        { label: 'Newest products', value: 'latest' },
        { label: 'From a category', value: 'category' },
        { label: 'From a collection', value: 'collection' },
        { label: 'Pick products', value: 'selection' },
      ],
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      admin: { condition: (_, siblingData) => siblingData?.source === 'category' },
    },
    {
      name: 'collection',
      type: 'relationship',
      relationTo: 'curated-collections',
      required: true,
      admin: { condition: (_, siblingData) => siblingData?.source === 'collection' },
    },
    {
      name: 'products',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
      required: true,
      admin: { condition: (_, siblingData) => siblingData?.source === 'selection' },
    },
    {
      name: 'limit',
      type: 'number',
      defaultValue: 8,
      min: 1,
      max: 48,
      admin: { condition: (_, siblingData) => siblingData?.source !== 'selection' },
    },
  ],
}
