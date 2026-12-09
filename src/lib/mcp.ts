import {
  APIError,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
  type PayloadRequest,
} from 'payload'
import type { mcpPlugin } from '@payloadcms/plugin-mcp'

import { z } from 'zod3' // same zod 3 the MCP plugin uses (the app itself is on zod 4)

import { isOwner, isOwnerField, hiddenUnlessOwner } from '@/access/roles'
import { PRICE_MODES } from '@/lib/config'

type McpOptions = Parameters<typeof mcpPlugin>[0]

/**
 * Claude-chat connector (the admin app only, at /api/mcp).
 *
 * - A key acts as the staff user it is tied to, so the rules in `access/roles.ts` still apply
 *   (create a dedicated "Claude chat" user with the editor role and tie the key to it).
 * - Products can only be written through `upsertProductDraft`, which always saves a draft.
 *   Nothing reaches the shop until a person publishes it in the admin.
 * - Nothing here can reach users, enquiries, site settings or redirects, and nothing can delete.
 */

const paragraphs = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: text
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          { type: 'text', text: part, version: 1, format: 0, detail: 0, mode: 'normal', style: '' },
        ],
      })),
  },
})

const upsertShape = {
  sku: z
    .string()
    .min(1)
    .max(80)
    .describe('Unique product code. An existing SKU is updated, a new one is created.'),
  name: z.string().min(1).max(200).optional().describe('Required when the SKU is new.'),
  shortDescription: z.string().max(300).optional(),
  descriptionText: z
    .string()
    .max(10000)
    .optional()
    .describe('Plain text; blank lines start a new paragraph.'),
  priceMode: z.enum(PRICE_MODES).optional().describe('exact, startingFrom or onRequest'),
  price: z.number().min(0).optional().describe('Rupees, including GST. Leave out for onRequest.'),
  moq: z.number().int().min(1).optional().describe('Minimum order quantity'),
  leadTimeDays: z.number().int().min(0).optional(),
  imageIds: z
    .array(z.number().int())
    .max(20)
    .optional()
    .describe('Existing media ids (use findMedia). First is the main image.'),
  categoryIds: z.array(z.number().int()).max(20).optional(),
  occasionIds: z.array(z.number().int()).max(20).optional(),
  recipientIds: z.array(z.number().int()).max(20).optional(),
  budgetBandId: z.number().int().nullable().optional(),
}
const upsertSchema = z.object(upsertShape)

const upsertProductDraft = async (rawArgs: Record<string, unknown>, req: PayloadRequest) => {
  const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] })
  const parsed = upsertSchema.safeParse(rawArgs)
  if (!parsed.success)
    return text(
      `Not saved. ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`,
    )
  const a = parsed.data

  const data: Record<string, unknown> = {}
  if (a.name !== undefined) data.name = a.name
  if (a.shortDescription !== undefined) data.shortDescription = a.shortDescription
  if (a.descriptionText !== undefined) data.description = paragraphs(a.descriptionText)
  if (a.priceMode !== undefined) data.priceMode = a.priceMode
  if (a.price !== undefined) data.price = a.price
  if (a.moq !== undefined) data.moq = a.moq
  if (a.leadTimeDays !== undefined) data.leadTimeDays = a.leadTimeDays
  if (a.imageIds !== undefined) data.images = a.imageIds
  if (a.categoryIds !== undefined) data.categories = a.categoryIds
  if (a.occasionIds !== undefined) data.occasions = a.occasionIds
  if (a.recipientIds !== undefined) data.recipients = a.recipientIds
  if (a.budgetBandId !== undefined) data.budgetBand = a.budgetBandId

  const { payload, user } = req
  try {
    const existing = await payload.find({
      collection: 'products',
      where: { sku: { equals: a.sku } },
      draft: true,
      limit: 1,
      depth: 0,
      user,
      overrideAccess: false,
      req,
    })
    const found = existing.docs[0]
    if (!found && !a.name) return text('Not saved. This SKU is new, so "name" is required.')

    const saved = found
      ? await payload.update({
          collection: 'products',
          id: found.id,
          data,
          draft: true,
          depth: 0,
          user,
          overrideAccess: false,
          req,
        })
      : await payload.create({
          collection: 'products',
          data: { ...data, sku: a.sku, name: a.name as string } as never,
          draft: true,
          depth: 0,
          user,
          overrideAccess: false,
          req,
        })

    return text(
      `${found ? 'Updated' : 'Created'} draft for SKU ${a.sku} (product id ${saved.id}, slug ${saved.slug}). ` +
        'It is NOT on the shop yet: a person must publish it in the admin.',
    )
  } catch (error) {
    // Rule problems (a missing field, a bad value) help the caller; anything else stays in the server log
    if (error instanceof APIError && error.status < 500) return text(`Not saved: ${error.message}`)
    payload.logger.error({ err: error, msg: 'upsertProductDraft failed' })
    return text('Not saved: something went wrong on the server. Nothing was changed.')
  }
}

/** A key may only act as an editor-level user, never as an owner or admin. */
const editorOnly: CollectionBeforeValidateHook = async ({ data, req }) => {
  const id = (data as { user?: unknown } | undefined)?.user
  if (id === undefined || id === null) return data
  const user = await req.payload.findByID({
    collection: 'users',
    id: typeof id === 'object' ? (id as { id: number }).id : (id as number),
    depth: 0,
    overrideAccess: true,
  })
  if (user.roles?.some((role) => role === 'owner' || role === 'admin')) {
    throw new APIError(
      'Tie the key to a dedicated user with the Editor role, not an owner or admin.',
      400,
    )
  }
  return data
}

const ownerOnlyKeys = (collection: CollectionConfig): CollectionConfig => ({
  ...collection,
  hooks: {
    ...collection.hooks,
    beforeValidate: [...(collection.hooks?.beforeValidate ?? []), editorOnly],
  },
  access: {
    ...collection.access,
    create: isOwner,
    read: isOwner,
    update: isOwner,
    delete: isOwner,
    unlock: isOwner,
  },
  admin: { ...collection.admin, hidden: hiddenUnlessOwner },
  fields: collection.fields.map((field) =>
    'name' in field && field.name === 'user'
      ? ({
          ...field,
          // The owner picks which staff user the key acts as (use a dedicated editor-role user)
          access: { create: isOwnerField, update: () => false },
          defaultValue: undefined,
        } as typeof field)
      : field,
  ),
})

export const mcpOptions: McpOptions = {
  disabled: process.env.APP_MODE === 'site',
  overrideApiKeyCollection: ownerOnlyKeys,
  collections: {
    products: {
      enabled: { find: true },
      description:
        'Gift products. Read only here; to create or change one use upsertProductDraft, which saves a draft.',
    },
    categories: {
      enabled: { find: true, create: true, update: true },
      description: 'Product categories (can be nested with parent).',
    },
    tags: {
      enabled: { find: true, create: true, update: true },
      description: 'Filter tags. type is occasion, recipient or budget.',
    },
    'curated-collections': {
      enabled: { find: true, create: true, update: true },
      description:
        'Curated collections such as "Diwali gifts". Saved immediately (no draft), but the shop only lists published products.',
    },
    media: {
      enabled: { find: true },
      description: 'Uploaded photos. Read only: use the ids when saving a product.',
    },
  },
  mcp: {
    tools: [
      {
        name: 'upsertProductDraft',
        description:
          'Create or update a product by SKU and save it as a DRAFT. It never publishes. Only the fields you pass are changed.',
        parameters: upsertShape,
        handler: upsertProductDraft,
      },
    ],
  },
}
