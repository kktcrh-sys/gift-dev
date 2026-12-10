import type { CollectionConfig, NumberFieldSingleValidation } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { slugField } from 'payload'

import { hiddenUnlessContentEditor, isContentEditor, staffOrPublished } from '@/access/roles'
import { seoTab } from '@/fields/seo'
import { DEFAULT_PRICE_MODE } from '@/lib/config'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { revalidateProduct, revalidateProductDelete } from '../hooks/revalidateCatalogue'
import { readProductCollections, syncProductCollections } from '../hooks/syncProductCollections'

const priceRequiredUnlessOnRequest: NumberFieldSingleValidation = (value, { siblingData }) => {
  const { priceMode } = siblingData as { priceMode?: string }
  if (priceMode === 'onRequest') return true
  if (value === null || value === undefined)
    return 'Enter a price, or set the price mode to "Price on request".'
  return value >= 0 ? true : 'Price cannot be negative.'
}

export const Products: CollectionConfig<'products'> = {
  slug: 'products',
  access: {
    create: isContentEditor,
    delete: isContentEditor,
    read: staffOrPublished,
    update: isContentEditor,
  },
  defaultPopulate: {
    name: true,
    slug: true,
    sku: true,
    images: true,
    priceMode: true,
    price: true,
    moq: true,
    shortDescription: true,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'sku', 'categories', 'priceMode', 'price', '_status'],
    listSearchableFields: ['name', 'sku'],
    hidden: hiddenUnlessContentEditor,
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug, collection: 'products', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'products', req }),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Organise',
          fields: [
            {
              name: 'categories',
              type: 'relationship',
              admin: {
                description:
                  'Where shoppers find this gift. You can create a new category from here.',
              },
              relationTo: 'categories',
              hasMany: true,
              index: true,
            },
            {
              // Not stored: read from, and saved into, each collection's own product list
              name: 'collections',
              label: 'Collections (e.g. Diwali gifts)',
              type: 'relationship',
              relationTo: 'curated-collections',
              hasMany: true,
              virtual: true,
              hooks: { afterRead: [readProductCollections] },
              admin: {
                description:
                  'Adds this gift to those collections (at the end of each list). To change the order, open the collection.',
              },
            },
            {
              name: 'occasions',
              type: 'relationship',
              admin: { description: 'e.g. Diwali, Wedding. Used by the Occasion filter.' },
              relationTo: 'tags',
              hasMany: true,
              filterOptions: { type: { equals: 'occasion' } },
            },
            {
              name: 'recipients',
              type: 'relationship',
              admin: { description: 'e.g. For her, For employees. Used by the Recipient filter.' },
              relationTo: 'tags',
              hasMany: true,
              filterOptions: { type: { equals: 'recipient' } },
            },
            {
              name: 'budgetBand',
              label: 'Budget band',
              type: 'relationship',
              admin: { description: 'One band, e.g. Under ₹1,000. Used by the Budget filter.' },
              relationTo: 'tags',
              filterOptions: { type: { equals: 'budget' } },
            },
          ],
        },
        {
          label: 'Details',
          fields: [
            {
              name: 'sku',
              label: 'SKU',
              type: 'text',
              required: true,
              unique: true,
              index: true,
              admin: { description: 'Unique product code. The CSV import matches on this.' },
            },
            {
              name: 'images',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: false,
              admin: {
                description:
                  'The first image is the main one. Every image must have alt text. Until you add photos, shoppers see a friendly illustrated placeholder.',
              },
            },
            {
              name: 'shortDescription',
              type: 'textarea',
              maxLength: 300,
              admin: { description: 'One or two lines for product cards.' },
            },
            {
              name: 'description',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                ],
              }),
            },
          ],
        },
        {
          label: 'Pricing & ordering',
          fields: [
            {
              name: 'priceMode',
              type: 'select',
              required: true,
              defaultValue: DEFAULT_PRICE_MODE,
              options: [
                { label: 'Exact price (₹X)', value: 'exact' },
                { label: 'Starting from (Starting from ₹X)', value: 'startingFrom' },
                { label: 'Price on request', value: 'onRequest' },
              ],
            },
            {
              name: 'price',
              type: 'number',
              min: 0,
              validate: priceRequiredUnlessOnRequest,
              admin: {
                description: 'In ₹, including GST.',
                condition: (_, siblingData) => siblingData?.priceMode !== 'onRequest',
              },
            },
            {
              name: 'bulkTiers',
              type: 'array',
              admin: {
                description: 'Lower per-unit prices for larger orders (₹, incl. GST).',
                initCollapsed: true,
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'minQty',
                      label: 'From quantity',
                      type: 'number',
                      required: true,
                      min: 1,
                    },
                    { name: 'pricePerUnit', type: 'number', required: true, min: 0 },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'moq',
                  label: 'Minimum order quantity',
                  type: 'number',
                  min: 1,
                },
                {
                  name: 'leadTimeDays',
                  label: 'Lead time (days)',
                  type: 'number',
                  min: 0,
                },
              ],
            },
            {
              name: 'customisation',
              type: 'array',
              admin: { description: 'Personalisation options buyers can ask for.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'option',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Logo branding', value: 'logo' },
                        { label: 'Message card', value: 'messageCard' },
                        { label: 'Gift wrap', value: 'giftWrap' },
                        { label: 'Name engraving', value: 'engraving' },
                        { label: 'Custom packaging', value: 'customPackaging' },
                        { label: 'Other', value: 'other' },
                      ],
                    },
                    { name: 'details', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        seoTab,
      ],
    },
    slugField({ useAsSlug: 'name' }),
  ],
  hooks: {
    afterChange: [syncProductCollections, revalidateProduct],
    afterDelete: [revalidateProductDelete],
  },
  versions: {
    drafts: {
      autosave: { interval: 375 },
      schedulePublish: true,
    },
    maxPerDoc: 25,
  },
}
