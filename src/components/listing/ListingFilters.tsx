import Link from 'next/link'
import React from 'react'

import { buttonVariants } from '@/components/ui/button-variants'
import { SORTS, hasActiveFilters, type FilterOptions, type ListingParams } from '@/lib/catalogue'

type Props = {
  /** Path the form submits to (the page's own address). */
  action: string
  params: ListingParams
  options: FilterOptions
  /** Show the search box (search page only). */
  withSearch?: boolean
  /** Show the category group (not on a category page, where it is already fixed). */
  withCategories?: boolean
  /** Offer "Featured" in the sort list (collection pages). */
  withFeatured?: boolean
}

const fieldset = 'border-0 p-0 m-0'
const legend = 'eyebrow mb-2'

const Group: React.FC<{
  name: 'occasion' | 'recipient' | 'budget' | 'category'
  title: string
  items: { id: number; name: string; slug?: string | null }[]
  selected: string[]
}> = ({ name, title, items, selected }) => {
  if (!items.length) return null
  return (
    <fieldset className={fieldset}>
      <legend className={legend}>{title}</legend>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name={name}
                value={item.slug ?? ''}
                defaultChecked={selected.includes(item.slug ?? '')}
                className="size-4 accent-primary"
              />
              {item.name}
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}

/**
 * Plain GET form: works without JavaScript and keeps every filter in the URL,
 * so a filtered list can be shared or bookmarked. On mobile it folds away.
 */
export const ListingFilters: React.FC<Props> = ({
  action,
  params,
  options,
  withSearch,
  withCategories,
  withFeatured,
}) => {
  const active = hasActiveFilters(params)
  const sorts = SORTS.filter((s) => withFeatured || s.value !== 'featured')

  return (
    <form action={action} method="get" className="space-y-5" aria-label="Filter and sort gifts">
      <details className="group deckle p-4 lg:hidden" open={active}>
        <summary className="eyebrow cursor-pointer">Filters{active ? ' (on)' : ''}</summary>
        <div className="mt-4 space-y-5">
          <Fields
            params={params}
            options={options}
            withSearch={withSearch}
            withCategories={withCategories}
            withFeatured={withFeatured}
            sorts={sorts}
          />
          <Actions action={action} active={active} />
        </div>
      </details>

      <div className="hidden space-y-5 lg:block">
        <Fields
          params={params}
          options={options}
          withSearch={withSearch}
          withCategories={withCategories}
          withFeatured={withFeatured}
          sorts={sorts}
        />
        <Actions action={action} active={active} />
      </div>
    </form>
  )
}

const Fields: React.FC<
  Omit<Props, 'action'> & { sorts: readonly { value: string; label: string }[] }
> = ({ params, options, withSearch, withCategories, sorts }) => (
  <>
    {withSearch && (
      <div>
        <label htmlFor="listing-q" className={legend + ' block'}>
          Search
        </label>
        <input
          id="listing-q"
          type="search"
          name="q"
          defaultValue={params.q}
          maxLength={100}
          placeholder="Name, code or keyword"
          className="h-11 w-full border border-input bg-ivory px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring rounded-xl"
        />
      </div>
    )}
    <div>
      <label htmlFor="listing-sort" className={legend + ' block'}>
        Sort by
      </label>
      <select
        id="listing-sort"
        name="sort"
        defaultValue={params.sort ?? sorts[0]?.value}
        className="h-11 w-full border border-input bg-ivory px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring rounded-xl"
      >
        {sorts.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
    <Group name="occasion" title="Occasion" items={options.occasion} selected={params.occasion} />
    <Group
      name="recipient"
      title="Recipient"
      items={options.recipient}
      selected={params.recipient}
    />
    <Group name="budget" title="Budget" items={options.budget} selected={params.budget} />
    {withCategories && (
      <Group
        name="category"
        title="Category"
        items={options.categories}
        selected={params.category}
      />
    )}
  </>
)

const Actions: React.FC<{ action: string; active: boolean }> = ({ action, active }) => (
  <div className="flex items-center gap-3">
    <button type="submit" className={buttonVariants()}>
      Apply
    </button>
    {active && (
      <Link href={action} className="text-sm underline underline-offset-2 hover:no-underline">
        Clear all
      </Link>
    )}
  </div>
)
