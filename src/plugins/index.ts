import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { anyone } from '@/access/anyone'
import { mcpOptions } from '@/lib/mcp'
import {
  hiddenUnlessContentEditor,
  hiddenUnlessManager,
  isContentEditor,
  isManager,
} from '@/access/roles'
import { BRAND_NAME } from '@/lib/config'
import { CuratedCollection, Page, Product } from '@/payload-types'
import { docPath, type LinkableCollection } from '@/utilities/docPath'
import { getServerSideURL } from '@/utilities/getURL'

type SeoDoc = Page | Product | CuratedCollection

const docTitle = (doc: Partial<SeoDoc> | undefined) =>
  doc && ('name' in doc ? doc.name : (doc as Partial<Page | CuratedCollection>).title)

const generateTitle: GenerateTitle<SeoDoc> = ({ doc }) => {
  const title = docTitle(doc)
  return title ? `${title} | ${BRAND_NAME}` : BRAND_NAME
}

const generateURL: GenerateURL<SeoDoc> = ({ doc, collectionSlug }) => {
  const url = getServerSideURL()
  return doc?.slug ? `${url}${docPath(collectionSlug as LinkableCollection, doc.slug)}` : url
}

const contentAccess = {
  read: isContentEditor,
  create: isContentEditor,
  update: isContentEditor,
  delete: isContentEditor,
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'products', 'curated-collections', 'categories'],
    overrides: {
      // Redirects can send visitors anywhere, so only owners and admins manage them
      access: { read: isManager, create: isManager, update: isManager, delete: isManager },
      admin: { hidden: hiddenUnlessManager },
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateLabel: (_, doc) => String(doc.name ?? ''),
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  searchPlugin({
    collections: ['products'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      access: { ...contentAccess, read: anyone },
      admin: { hidden: hiddenUnlessContentEditor },
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
  mcpPlugin(mcpOptions),
  // Images go to Vercel Blob when a token is set; otherwise to public/media (local dev only)
  vercelBlobStorage({
    enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    // Keep the database schema the same whether or not a token is set (the plugin adds an
    // `_objectKey` column to media only when active, which broke uploads once a token appeared)
    alwaysInsertFields: true,
    // Public product photos load straight from the Blob CDN: faster, cheaper, and they keep working
    // when the shop is deployed without /api. (Media is publicly readable anyway.)
    collections: { media: { disablePayloadAccessControl: true } },
    token: process.env.BLOB_READ_WRITE_TOKEN,
    // Uploads go straight from the browser to Blob, avoiding Vercel's 4.5 MB request limit
    clientUploads: true,
  }),
]
