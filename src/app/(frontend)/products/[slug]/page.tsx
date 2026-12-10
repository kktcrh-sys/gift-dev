import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { MessageCircle, Phone } from 'lucide-react'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import type { Category, Media as MediaDoc, Product, Tag } from '@/payload-types'

import { TrackOnView } from '@/components/Analytics/TrackOnView'
import { AddToEnquiryButton } from '@/components/enquiry/AddToEnquiryButton'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { PriceDisplay } from '@/components/PriceDisplay'
import { ProductCard } from '@/components/ProductCard'
import { ProductGallery } from '@/components/ProductGallery'
import { buttonVariants } from '@/components/ui/button-variants'
import RichText from '@/components/RichText'
import { JsonLd } from '@/components/JsonLd'
import { CURRENCY, toItem } from '@/lib/analytics'
import { telHref, whatsappHref } from '@/lib/contact'
import { breadcrumbJsonLd, buildMetadata, productJsonLd } from '@/lib/seo'
import { docPath } from '@/utilities/docPath'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Args = { params: Promise<{ slug: string }> }

const rupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

const CUSTOMISATION_LABELS: Record<string, string> = {
  logo: 'Logo branding',
  messageCard: 'Message card',
  giftWrap: 'Gift wrap',
  engraving: 'Name engraving',
  customPackaging: 'Custom packaging',
  other: 'Other',
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const products = await payload.find({
    collection: 'products',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: { slug: true },
  })
  return products.docs.filter((p) => p.slug).map(({ slug }) => ({ slug: slug as string }))
}

const getProduct = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'products',
    draft,
    limit: 1,
    depth: 2,
    pagination: false,
    overrideAccess: draft,
    where: { slug: { equals: slug } },
  })
  return docs[0] ?? null
})

const isObject = <T extends object>(value: unknown): value is T =>
  typeof value === 'object' && value !== null

export default async function ProductPage({ params }: Args) {
  const { isEnabled: draft } = await draftMode()
  const slug = decodeURIComponent((await params).slug)
  const product = await getProduct(slug)

  if (!product) return <PayloadRedirects url={`/products/${slug}`} />

  const settings = await getCachedGlobal('site-settings', 1)()
  const payload = await getPayload({ config: configPromise })

  const categories = (product.categories ?? []).filter(isObject<Category>)
  const tags = [
    ...(product.occasions ?? []),
    ...(product.recipients ?? []),
    ...(product.budgetBand ? [product.budgetBand] : []),
  ].filter(isObject<Tag>)

  const related = categories.length
    ? await payload.find({
        collection: 'products',
        where: {
          and: [
            { categories: { in: categories.map((c) => c.id) } },
            { id: { not_equals: product.id } },
          ],
        },
        limit: 4,
        depth: 1,
        select: {
          name: true,
          slug: true,
          sku: true,
          images: true,
          priceMode: true,
          price: true,
          moq: true,
          shortDescription: true,
        },
        overrideAccess: false,
      })
    : null

  const images = (product.images ?? []).filter(isObject<MediaDoc>)
  const first = images[0]
  const wa = whatsappHref(
    settings.whatsappNumber,
    `Hi, I'd like to know more about ${product.name} (${product.sku}).`,
  )
  const tel = telHref(settings.phone)
  const tiers = [...(product.bulkTiers ?? [])].sort((a, b) => a.minQty - b.minQty)
  const customisation = product.customisation ?? []

  const contactLink = buttonVariants({ variant: 'outline' })

  return (
    <article className="container pt-8 pb-24 sm:pt-12">
      <PayloadRedirects disableNotFound url={`/products/${slug}`} />
      {draft && <LivePreviewListener />}
      <TrackOnView
        key={product.id}
        event="view_item"
        params={{
          currency: CURRENCY,
          items: [toItem({ ...product, category: categories[0]?.name })],
        }}
      />
      <JsonLd
        data={[
          productJsonLd({
            name: product.name,
            sku: product.sku,
            description: product.meta?.description || product.shortDescription,
            path: docPath('products', product.slug),
            images: images.map((image) => image.url).filter((url): url is string => Boolean(url)),
            priceMode: product.priceMode,
            price: product.price,
            moq: product.moq,
            leadTimeDays: product.leadTimeDays,
            customisation: (product.customisation ?? []).map(
              (c) => CUSTOMISATION_LABELS[c.option] ?? c.option,
            ),
          }),
          breadcrumbJsonLd([
            { label: 'Home', href: '/' },
            ...(categories[0]
              ? [{ label: categories[0].name, href: docPath('categories', categories[0].slug) }]
              : []),
            { label: product.name },
          ]),
        ]}
      />

      <nav
        aria-label="Breadcrumb"
        className="mb-6 font-label text-[0.6875rem] uppercase tracking-[0.06em] text-ink/70"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="underline-offset-2 hover:underline">
              Home
            </Link>
          </li>
          {categories[0] && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden>/</span>
              <Link
                href={docPath('categories', categories[0].slug)}
                className="underline-offset-2 hover:underline"
              >
                {categories[0].name}
              </Link>
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            <span aria-current="page">{product.name}</span>
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
        <ProductGallery images={images} name={product.name} />

        <div className="space-y-6">
          <header>
            <p className="eyebrow mb-2">Code {product.sku}</p>
            <h1 className="text-4xl font-normal tracking-tight text-cocoa sm:text-5xl">
              {product.name}
            </h1>
          </header>

          <PriceDisplay
            priceMode={product.priceMode}
            price={product.price}
            gstLabel={settings.gstLabel}
            className="border-y border-marigold/30 py-4 text-2xl"
          />

          {product.shortDescription && (
            <p className="font-normal leading-relaxed text-ink/80">{product.shortDescription}</p>
          )}

          <dl className="grid grid-cols-2 gap-4 text-sm">
            {product.moq ? (
              <div>
                <dt className="eyebrow !text-ink/65">Minimum order</dt>
                <dd className="font-medium">{product.moq}</dd>
              </div>
            ) : null}
            {product.leadTimeDays ? (
              <div>
                <dt className="eyebrow !text-ink/65">Lead time</dt>
                <dd className="font-medium">{product.leadTimeDays} days</dd>
              </div>
            ) : null}
          </dl>

          {tiers.length > 0 && (
            <div>
              <h2 className="eyebrow mb-2">Bulk pricing</h2>
              <table className="w-full text-sm">
                <caption className="sr-only">Price per unit by quantity, in rupees</caption>
                <thead>
                  <tr className="border-b border-marigold/40 text-left text-ink/65">
                    <th scope="col" className="py-1.5 font-normal">
                      Quantity
                    </th>
                    <th scope="col" className="py-1.5 text-right font-normal">
                      Per unit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map((tier) => (
                    <tr key={tier.id ?? tier.minQty} className="border-b border-marigold/20">
                      <td className="py-1.5">{tier.minQty}+</td>
                      <td className="py-1.5 text-right font-medium">
                        ₹{rupees.format(tier.pricePerUnit)}{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                          {settings.gstLabel || 'incl. GST'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {customisation.length > 0 && (
            <div>
              <h2 className="eyebrow mb-2">Personalisation</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {customisation.map((c) => (
                  <li key={c.id ?? c.option}>
                    {CUSTOMISATION_LABELS[c.option] ?? c.option}
                    {c.details ? (
                      <span className="text-muted-foreground"> — {c.details}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="deckle space-y-3 p-5">
            <AddToEnquiryButton
              product={{
                productId: product.id,
                name: product.name,
                slug: product.slug ?? '',
                sku: product.sku,
                imageUrl: first?.sizes?.thumbnail?.url ?? first?.url ?? null,
                moq: product.moq,
              }}
            />
            <p className="text-xs font-normal text-ink/70">
              No payment online. Add gifts to your list and send one enquiry, and we&apos;ll reply
              with a quote.
            </p>
            <div className="flex flex-wrap gap-3">
              {wa && (
                <a href={wa} className={contactLink}>
                  <MessageCircle className="size-4" aria-hidden /> WhatsApp us
                </a>
              )}
              {tel && (
                <a href={tel} className={contactLink}>
                  <Phone className="size-4" aria-hidden /> Call
                </a>
              )}
            </div>
          </div>

          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {tags.map((tag) => (
                <li key={tag.id}>
                  <Link
                    href={`/search?${tag.type}=${encodeURIComponent(tag.slug ?? '')}`}
                    className="inline-flex h-8 items-center border border-marigold/40 px-3 font-label text-[0.6875rem] uppercase tracking-wider hover:border-primary hover:text-primary rounded-full"
                  >
                    {tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {product.description && (
        <section className="mt-12 max-w-3xl" aria-labelledby="about-heading">
          <h2
            id="about-heading"
            className="mb-4 border-b border-marigold/30 pb-3 text-3xl font-normal text-cocoa"
          >
            About this gift
          </h2>
          <RichText data={product.description} enableGutter={false} />
        </section>
      )}

      {related && related.docs.length > 0 && (
        <section className="mt-16" aria-labelledby="related-heading" data-list-name="related">
          <h2
            id="related-heading"
            className="mb-8 border-b border-marigold/30 pb-4 text-3xl font-normal tracking-tight text-cocoa sm:text-4xl"
          >
            You may also like
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {related.docs.map((p) => (
              <li key={p.id}>
                <ProductCard product={p as Product} gstLabel={settings.gstLabel} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const slug = decodeURIComponent((await params).slug)
  const [product, settings] = await Promise.all([
    getProduct(slug),
    getCachedGlobal('site-settings', 0)(),
  ])
  if (!product) return { title: `Not found | ${settings.siteName}` }

  const image = product.meta?.image ?? product.images?.[0]

  return buildMetadata({
    title: product.meta?.title || `${product.name} | ${settings.siteName}`,
    description: product.meta?.description || product.shortDescription,
    path: docPath('products', product.slug),
    image: isObject<MediaDoc>(image) ? image : null,
  })
}
