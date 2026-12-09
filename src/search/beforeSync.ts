import { BeforeSync, DocToSync } from '@payloadcms/plugin-search/types'

export const beforeSyncWithSearch: BeforeSync = async ({ req, originalDoc, searchDoc }) => {
  const {
    doc: { relationTo: collection },
  } = searchDoc

  const { slug, id, categories, name, sku, shortDescription, meta } = originalDoc

  const modifiedDoc: DocToSync = {
    ...searchDoc,
    // the plugin's own `title` is what the search page matches on, so include the SKU
    title: [name, sku].filter(Boolean).join(' · '),
    slug,
    meta: {
      ...meta,
      title: meta?.title || name,
      image:
        meta?.image?.id || meta?.image || originalDoc.images?.[0]?.id || originalDoc.images?.[0],
      description: meta?.description || shortDescription,
    },
    categories: [],
  }

  if (categories && Array.isArray(categories) && categories.length > 0) {
    const populatedCategories: { id: string | number; name: string }[] = []
    for (const category of categories) {
      if (!category) {
        continue
      }

      if (typeof category === 'object') {
        populatedCategories.push(category)
        continue
      }

      const doc = await req.payload.findByID({
        collection: 'categories',
        id: category,
        disableErrors: true,
        depth: 0,
        select: { name: true },
        req,
      })

      if (doc !== null) {
        populatedCategories.push(doc)
      } else {
        console.error(
          `Failed. Category not found when syncing collection '${collection}' with id: '${id}' to search.`,
        )
      }
    }

    modifiedDoc.categories = populatedCategories.map((each) => ({
      relationTo: 'categories',
      categoryID: String(each.id),
      title: each.name,
    }))
  }

  return modifiedDoc
}
