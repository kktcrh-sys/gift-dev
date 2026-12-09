import type { CollectionAfterChangeHook, FieldHook } from 'payload'

/**
 * "Collections" on a product is a convenience for editors. The truth stays in each
 * collection's own `products` list (that is also what sets the display order), so
 * this field is not stored: it is read from the collections, and saving it updates them.
 */

const idOf = (value: unknown): number | null => {
  const raw = typeof value === 'object' && value !== null ? (value as { id?: unknown }).id : value
  const id = Number(raw)
  return Number.isInteger(id) ? id : null
}

/** Which collections currently list this product (admin only; the shop never selects this field). */
export const readProductCollections: FieldHook = async ({ data, req }) => {
  if (!req.user || !data?.id) return undefined
  const { docs } = await req.payload.find({
    collection: 'curated-collections',
    where: { products: { equals: data.id } },
    limit: 100,
    pagination: false,
    depth: 0,
    select: { title: true },
    req,
  })
  return docs.map((doc) => doc.id)
}

/** Adds the product to newly picked collections (at the end) and removes it from unpicked ones. */
export const syncProductCollections: CollectionAfterChangeHook = async ({ doc, req }) => {
  const picked = (req.data as { collections?: unknown } | undefined)?.collections
  if (!Array.isArray(picked) || req.context.skipCollectionSync) return doc

  const wanted = new Set(picked.map(idOf).filter((id): id is number => id !== null))
  const { docs } = await req.payload.find({
    collection: 'curated-collections',
    limit: 500,
    pagination: false,
    depth: 0,
    select: { products: true },
    req,
  })

  for (const collection of docs) {
    const current = (collection.products ?? []).map(idOf).filter((id): id is number => id !== null)
    const has = current.includes(doc.id)
    const next = wanted.has(collection.id)
      ? has
        ? null
        : [...current, doc.id]
      : has
        ? current.filter((id) => id !== doc.id)
        : null
    if (!next) continue

    await req.payload.update({
      collection: 'curated-collections',
      id: collection.id,
      data: { products: next },
      // The product edit already required content-editor rights, which also cover collections
      overrideAccess: true,
      context: { ...req.context, skipCollectionSync: true },
      req,
    })
  }
  return doc
}
