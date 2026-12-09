import { ArrowRight, Gift, ListChecks, MessageCircle, Phone, Send, Handshake } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { Media as MediaDoc, SiteSetting } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { ProductCard } from '@/components/ProductCard'
import { CategoryFilterGrid } from '@/components/home/CategoryFilterGrid'
import { OpeningRitual } from '@/components/home/OpeningRitual'
import { buttonVariants } from '@/components/ui/button-variants'
import { FAQBlock } from '@/blocks/FAQ/Component'
import {
  demoBudgets,
  demoCategories,
  demoCollection,
  demoOccasions,
  demoRecipients,
  homeFaqs,
  howItWorks,
  originsPillars,
  ritualSteps,
} from '@/lib/demoContent'
import type { HomeData } from '@/lib/home'
import { telHref, whatsappHref } from '@/lib/contact'
import { cn } from '@/utilities/ui'
import { docPath } from '@/utilities/docPath'

type Props = { data: HomeData; settings: SiteSetting }

const buttonPrimary = buttonVariants({ size: 'lg' })
const buttonOutline = buttonVariants({ variant: 'outline', size: 'lg' })

const searchHref = (q: string) => `/search?q=${encodeURIComponent(q)}`
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

const isMedia = (value: unknown): value is MediaDoc => typeof value === 'object' && value !== null

/** Product photos from the home data, used as hero and feature imagery when no banner is set. */
const productPhotos = (data: HomeData): MediaDoc[] => {
  const products = [...data.latest, ...data.collections.flatMap((c) => c.products)]
  const seen = new Set<number>()
  const photos: MediaDoc[] = []
  for (const product of products) {
    const image = product.images?.[0]
    if (isMedia(image) && !seen.has(image.id)) {
      seen.add(image.id)
      photos.push(image)
    }
  }
  return photos
}

const Heading: React.FC<{
  eyebrow?: string
  title: string
  id?: string
  intro?: string
  align?: 'left' | 'center'
  dark?: boolean
  italicIntro?: boolean
  action?: React.ReactNode
}> = ({ eyebrow, title, id, intro, align = 'left', dark, italicIntro, action }) => (
  <div
    className={cn(
      'mb-16 flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
      align === 'center' && 'items-center text-center md:flex-col md:items-center',
    )}
  >
    <div className={cn(align === 'center' && 'mx-auto max-w-2xl')}>
      {eyebrow && (
        <p
          className={cn(
            'eyebrow mb-3 flex items-center gap-3',
            align === 'center' && 'justify-center',
            dark && '!text-marigold',
          )}
        >
          <span aria-hidden className="h-px w-8 bg-marigold" />
          {eyebrow}
          {align === 'center' && <span aria-hidden className="h-px w-8 bg-marigold" />}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          'text-3xl font-normal tracking-tight text-balance lg:text-5xl',
          dark ? 'text-marigold-light' : 'text-cocoa',
        )}
      >
        {title}
      </h2>
      {intro && (
        <p
          className={cn(
            'mt-4 max-w-xl leading-relaxed',
            italicIntro ? 'font-heading text-lg italic' : 'text-base font-normal',
            dark ? 'text-cream/75' : 'text-ink/75',
            align === 'center' && 'mx-auto',
          )}
        >
          {intro}
        </p>
      )}
    </div>
    {action}
  </div>
)

/** Headline with its last two words in cobalt italics, as in the design. */
const Headline: React.FC<{ text: string }> = ({ text }) => {
  const words = text.trim().split(/\s+/)
  if (words.length < 3) return <>{text}</>
  return (
    <>
      {words.slice(0, -2).join(' ')} <br className="hidden sm:block" />
      <span className="font-normal italic text-primary">{words.slice(-2).join(' ')}</span>
    </>
  )
}

/** Image in a white mount with a thin gold frame, an optional label card on a corner and a small tag. */
const Framed: React.FC<{
  image?: MediaDoc | null
  priority?: boolean
  ratio?: string
  label?: { kicker: string; text: string }
  labelSide?: 'left' | 'right'
  tag?: string
}> = ({ image, priority, ratio = 'aspect-[4/5]', label, labelSide = 'left', tag }) => (
  <div className="relative border border-marigold/40 bg-white p-3 shadow-xl sm:p-4 rounded-3xl">
    <div className={cn('relative overflow-hidden border border-marigold/20 bg-secondary rounded-2xl', ratio)}>
      {image ? (
        <Media
          resource={image}
          fill
          priority={priority}
          size="(min-width: 1024px) 40vw, 100vw"
          imgClassName="object-cover transition-transform duration-1000 hover:scale-105"
        />
      ) : (
        <div
          aria-hidden
          className="flex size-full items-center justify-center bg-linear-to-br from-secondary to-accent"
        >
          <Gift className="size-16 text-marigold-text/40" strokeWidth={0.75} />
        </div>
      )}
    </div>
    {tag && (
      <span className="absolute -right-3 -top-3 hidden border border-marigold/60 bg-cream px-3 py-1 font-label text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-primary shadow sm:block rounded-full">
        {tag}
      </span>
    )}
    {label && (
      <div
        className={cn(
          'absolute -bottom-4 z-10 hidden items-center gap-3.5 border border-marigold bg-cocoa px-5 py-3.5 text-white shadow-xl sm:flex rounded-2xl',
          labelSide === 'left' ? '-left-4' : '-right-4',
        )}
      >
        <span aria-hidden className="text-sm text-marigold">
          ✦
        </span>
        <div>
          <span className="block font-label text-[0.6875rem] uppercase tracking-[0.1em] text-marigold-light">
            {label.kicker}
          </span>
          <span className="block font-heading text-base">{label.text}</span>
        </div>
      </div>
    )}
  </div>
)

const heroButton = cn(buttonPrimary, 'h-auto px-9 py-4')
const heroButtonOutline = cn(buttonOutline, 'h-auto px-8 py-4')

const Hero: React.FC<Props> = ({ data, settings }) => {
  const banner = data.banners[0]
  const photos = productPhotos(data)
  const bannerImage = banner && isMedia(banner.desktopImage) ? banner.desktopImage : null
  const image = bannerImage ?? photos[0] ?? null
  const whatsapp = whatsappHref(settings.whatsappNumber, 'Hi, I would like help choosing gifts.')

  return (
    <section className="glow-warm relative overflow-hidden border-b border-marigold/25 bg-ivory">
      <div className="container grid items-center gap-12 py-14 lg:grid-cols-12 lg:gap-16 lg:py-24">
        <div className="flex max-w-2xl flex-col justify-center lg:col-span-6">
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span aria-hidden className="h-px w-8 bg-marigold" /> Wedding &amp; corporate gifting
          </p>
          <h1 className="mb-6 text-4xl font-normal leading-[1.04] tracking-tight text-cocoa sm:text-6xl lg:text-[66px]">
            <Headline text={banner?.headline || 'The right gift for every occasion.'} />
          </h1>
          <p className="mb-6 font-heading text-xl font-normal italic leading-relaxed text-ink/80 sm:text-2xl">
            Thoughtful gifts for teams, clients and celebrations.
          </p>
          <p className="mb-10 max-w-lg text-sm font-normal leading-relaxed text-ink/75">
            Browse the catalogue, shortlist what you like and send one enquiry. No payment online:
            our team replies with a quote.
          </p>
          <div className="mb-12 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:gap-5">
            {banner?.link ? (
              <CMSLink {...banner.link} appearance="default" size="lg" className={heroButton} />
            ) : (
              <a href="#categories" className={heroButton}>
                Browse gifts <span className="text-marigold-light">✦</span>
              </a>
            )}
            {whatsapp ? (
              <a
                href={whatsapp}
                className={heroButtonOutline}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" /> Ask on WhatsApp
              </a>
            ) : (
              <Link href="/search" className={heroButtonOutline}>
                Search the catalogue
              </Link>
            )}
          </div>
          <p className="flex items-center gap-4 border-t border-marigold/25 pt-6 font-label text-xs uppercase tracking-[0.06em] text-ink/70">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full border border-marigold bg-marigold/60"
            />
            Bulk pricing · Personalisation · Quote by enquiry
          </p>
        </div>

        <div className="lg:col-span-6">
          <Framed
            image={image}
            priority
            ratio="aspect-[16/10]"
            tag="Quote by enquiry"
            label={
              data.latest[0]
                ? { kicker: 'New in the catalogue', text: data.latest[0].name }
                : undefined
            }
          />
        </div>
      </div>
    </section>
  )
}

const Occasions: React.FC<Props> = ({ data }) => {
  const photos = productPhotos(data)
  const real = data.occasions.slice(0, 4)
  const items: { name: string; href: string; image: MediaDoc | null }[] = (
    real.length
      ? real.map((tag) => ({
          name: tag.name,
          href: `/search?occasion=${encodeURIComponent(tag.slug ?? '')}`,
          image: isMedia(tag.image) ? tag.image : null,
        }))
      : demoOccasions.slice(0, 4).map((name) => ({ name, href: searchHref(name), image: null }))
  ).map((item, i) => ({
    ...item,
    image: item.image ?? (photos.length ? photos[i % photos.length] : null),
  }))

  return (
    <section
      id="occasions"
      aria-labelledby="occasions-heading"
      className="scroll-mt-20 border-b border-marigold/20 bg-cream py-24"
    >
      <div className="container">
        <div className="mb-16 flex flex-col justify-between border-b border-marigold/30 pb-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-2">Shop by occasion</p>
            <h2
              id="occasions-heading"
              className="text-3xl font-normal tracking-tight text-cocoa lg:text-5xl"
            >
              Gifts for every milestone
            </h2>
          </div>
          <p className="mt-4 max-w-md font-heading text-base italic text-ink/70 md:mt-0">
            Start with the moment you are celebrating and we will show you what suits it.
          </p>
        </div>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <li key={item.name}>
              <Link
                href={item.href}
                className="deckle group flex h-full flex-col justify-between overflow-hidden transition-colors duration-300 hover:border-marigold focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span>
                  <span className="relative block aspect-[4/3] overflow-hidden border-b border-marigold/20 bg-ink/5">
                    {item.image ? (
                      <Media
                        resource={item.image}
                        fill
                        size="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                        imgClassName="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="flex size-full items-center justify-center bg-linear-to-br from-secondary to-accent"
                      >
                        <Gift className="size-10 text-marigold-text/40" strokeWidth={1} />
                      </span>
                    )}
                    <span className="absolute left-3 top-3 border border-marigold/40 bg-cocoa/90 px-2.5 py-1 font-label text-[0.6875rem] uppercase tracking-wider text-marigold-light rounded-full">
                      Occasion
                    </span>
                  </span>
                  <span className="block p-6">
                    <span className="mb-1 block font-heading text-sm font-semibold tracking-wider text-marigold-text">
                      {ROMAN[i]}.
                    </span>
                    <span className="mb-2 block font-heading text-2xl text-cocoa transition-colors duration-300 group-hover:text-primary">
                      {item.name}
                    </span>
                    <span className="block text-xs font-normal leading-relaxed text-ink/75">
                      Browse gifts for {item.name.toLowerCase()}.
                    </span>
                  </span>
                </span>
                <span className="inline-flex items-center p-6 pt-0 font-label text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-primary transition-colors duration-300 group-hover:text-marigold-text">
                  Explore <ArrowRight className="ml-2 size-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Gifts for</p>
            <div className="flex flex-wrap gap-2">
              {demoRecipients.map((name) => (
                <Link
                  key={name}
                  href={searchHref(name)}
                  className="inline-flex h-10 items-center rounded-full border border-marigold/50 bg-ivory px-4 font-label text-sm font-bold text-ink transition-colors hover:border-primary hover:bg-primary hover:text-ivory"
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-3">Budget</p>
            <div className="flex flex-wrap gap-2">
              {demoBudgets.map((name) => (
                <span
                  key={name}
                  className="inline-flex h-10 items-center rounded-full bg-blush px-4 font-label text-sm font-bold text-cocoa"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const Categories: React.FC<Props> = ({ data }) => {
  const real = data.categories
  const items = (real.length ? real : demoCategories).slice(0, 6)
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="scroll-mt-20 bg-ivory py-24"
    >
      <div className="container">
        <Heading
          eyebrow="The catalogue"
          title="Browse by category"
          id="categories-heading"
          align="center"
        />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {items.map((category, i) => {
            const isReal = 'slug' in category
            const image = isReal && isMedia(category.image) ? category.image : null
            const tile = (
              <span className="deckle relative block aspect-[16/10] overflow-hidden sm:aspect-[4/3]">
                {image ? (
                  <Media
                    resource={image}
                    fill
                    size="(min-width: 1024px) 33vw, 50vw"
                    imgClassName="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-full items-center justify-center bg-linear-to-br from-secondary to-accent"
                  >
                    <Gift className="size-10 text-marigold-text/40" strokeWidth={0.75} />
                  </span>
                )}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-cocoa/80 via-cocoa/10 to-transparent"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                  <span>
                    <span className="block font-label text-[0.6875rem] uppercase tracking-[0.1em] text-marigold">
                      {ROMAN[i]}
                    </span>
                    <span className="block font-heading text-2xl leading-tight sm:text-3xl">
                      {category.name}
                    </span>
                  </span>
                  <ArrowRight
                    className="mb-1 size-5 text-marigold transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </span>
            )
            return (
              <li key={category.name}>
                {isReal && category.slug ? (
                  <Link
                    href={docPath('categories', category.slug)}
                    className="group block focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {tile}
                  </Link>
                ) : (
                  <div className="group block">{tile}</div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

const Collections: React.FC<Props> = ({ data, settings }) => {
  const real = data.collections.filter((c) => c.products.length > 0)

  if (real.length === 0) {
    return (
      <section
        id="collections"
        aria-labelledby="demo-collection"
        className="scroll-mt-20 border-y border-marigold/25 bg-cream py-24"
      >
        <div className="container">
          <Heading
            eyebrow="Curated collection"
            title={demoCollection.title}
            id="demo-collection"
            align="center"
          />
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {demoCollection.products.map((product) => (
              <li key={product.id}>
                <ProductCard demo={product} gstLabel={settings.gstLabel} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  return (
    <>
      {real.map((collection, index) => (
        <section
          key={collection.id}
          id={collection.slug ?? undefined}
          aria-labelledby={`collection-${collection.id}`}
          data-list-name={`home_collection_${collection.slug ?? collection.id}`}
          className={cn(
            'scroll-mt-20 border-y border-marigold/25 py-24',
            index % 2 === 0 ? 'bg-cream' : 'bg-ivory',
          )}
        >
          <div className="container">
            <Heading
              eyebrow="Curated collection"
              title={collection.title}
              id={`collection-${collection.id}`}
              align="center"
            />
            <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {collection.products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} gstLabel={settings.gstLabel} />
                </li>
              ))}
            </ul>
            {collection.slug && (
              <div className="mt-12 text-center">
                <Link
                  href={docPath('curated-collections', collection.slug)}
                  className={buttonOutline}
                >
                  View the collection <ArrowRight className="size-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      ))}
    </>
  )
}

/** A product's categories plus their parents, so a top-level chip also matches its sub-categories. */
const productCategoryIds = (product: HomeData['latest'][number]): number[] => {
  const ids = new Set<number>()
  for (const category of product.categories ?? []) {
    if (typeof category === 'number') {
      ids.add(category)
      continue
    }
    ids.add(category.id)
    for (const crumb of category.breadcrumbs ?? []) {
      const doc = crumb.doc
      if (typeof doc === 'number') ids.add(doc)
      else if (doc) ids.add(doc.id)
    }
  }
  return [...ids]
}

const NewArrivals: React.FC<Props> = ({ data, settings }) => {
  if (data.latest.length === 0) return null
  return (
    <section
      id="new-arrivals"
      aria-labelledby="new-arrivals-heading"
      data-list-name="home_new_arrivals"
      className="scroll-mt-20 border-b border-marigold/30 bg-ivory py-24"
    >
      <div className="container">
        <Heading
          eyebrow="Just added"
          title="New arrivals"
          id="new-arrivals-heading"
          align="center"
          intro="The newest gifts in the catalogue, ready to add to your enquiry list."
        />
        <CategoryFilterGrid
          chips={data.categories.slice(0, 5).map((category) => ({
            id: category.id,
            name: category.name,
            href: docPath('categories', category.slug),
          }))}
          items={data.latest.map((product) => ({
            id: product.id,
            categoryIds: productCategoryIds(product),
            card: <ProductCard product={product} gstLabel={settings.gstLabel} />,
          }))}
          limit={8}
          allHref="/search"
          buttonClassName={buttonOutline}
        />
      </div>
    </section>
  )
}

const Ritual: React.FC<Props> = ({ data }) => {
  const photos = productPhotos(data)
  const image = photos[2] ?? photos[0] ?? null
  return (
    <section
      aria-labelledby="ritual-heading"
      className="border-b border-marigold/25 bg-cream py-24"
    >
      <div className="container">
        <Heading
          eyebrow="The unboxing"
          title="Made to be opened"
          id="ritual-heading"
          align="center"
          italicIntro
          intro="A good gift is remembered for how it arrives as much as what is inside."
        />
        <OpeningRitual steps={ritualSteps}>
          <div className="relative aspect-[4/3] overflow-hidden">
            {image ? (
              <Media
                resource={image}
                fill
                size="(min-width: 1024px) 40vw, 100vw"
                imgClassName="object-cover"
              />
            ) : (
              <div
                aria-hidden
                className="flex size-full items-center justify-center bg-linear-to-br from-secondary to-accent"
              >
                <Gift className="size-16 text-marigold-text/40" strokeWidth={0.75} />
              </div>
            )}
          </div>
        </OpeningRitual>
      </div>
    </section>
  )
}

const stepIcons = [ListChecks, Send, Handshake]

const HowItWorks: React.FC = () => (
  <section
    id="how-it-works"
    aria-labelledby="how-heading"
    className="scroll-mt-20 bg-cocoa py-24"
  >
    <div className="container">
      <Heading
        eyebrow="Simple and personal"
        title="How it works"
        id="how-heading"
        align="center"
        dark
      />
      <ol className="grid gap-px border border-marigold/30 bg-marigold/30 md:grid-cols-3 overflow-hidden rounded-2xl">
        {howItWorks.map((step, i) => {
          const Icon = stepIcons[i]
          return (
            <li key={step.title} className="bg-cocoa p-8 lg:p-10">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-heading text-5xl font-normal text-marigold">{ROMAN[i]}.</span>
                <Icon className="size-6 text-marigold" strokeWidth={1.25} aria-hidden />
              </div>
              <h3 className="font-heading text-3xl text-marigold-light">
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-3 text-sm font-normal leading-relaxed text-cream/75">
                {step.body}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  </section>
)

const bespokePoints = [
  { lead: 'Bulk pricing:', text: 'tiers on many gifts, confirmed in your quote.' },
  { lead: 'Your branding:', text: 'logo printing, message cards and custom packaging.' },
  { lead: 'One enquiry:', text: 'send your whole list and get one quote back.' },
]

const Bespoke: React.FC<Props> = ({ data, settings }) => {
  const photos = productPhotos(data)
  const image = photos[3] ?? photos[1] ?? photos[0] ?? null
  const whatsapp = whatsappHref(settings.whatsappNumber, 'Hi, I would like a bulk gifting quote.')
  return (
    <section
      aria-labelledby="bespoke-heading"
      className="border-b border-marigold/25 bg-cream py-24"
    >
      <div className="container grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Framed
            image={image}
            ratio="aspect-[4/3]"
            label={{ kicker: 'Corporate & bulk', text: 'Quote by enquiry' }}
            labelSide="right"
          />
        </div>
        <div className="lg:col-span-6">
          <p className="eyebrow mb-2">Corporate &amp; bulk gifting</p>
          <h2
            id="bespoke-heading"
            className="mb-5 text-3xl font-normal tracking-tight text-cocoa lg:text-5xl"
          >
            Gifting for teams, clients and weddings.
          </h2>
          <p className="mb-6 font-heading text-lg italic leading-relaxed text-ink/80">
            Tell us the quantity, the occasion and your budget. We will come back with options and a
            quote.
          </p>
          <ul className="mb-10 space-y-4 text-sm font-normal text-ink/85">
            {bespokePoints.map((point) => (
              <li key={point.lead} className="flex items-start gap-3">
                <span aria-hidden className="mt-0.5 shrink-0 text-sm text-marigold-text">
                  ✦
                </span>
                <span>
                  <strong className="font-medium text-cocoa">{point.lead}</strong> {point.text}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center sm:gap-5">
            <Link href="/enquiry" className={heroButton}>
              Start an enquiry
            </Link>
            {whatsapp && (
              <a
                href={whatsapp}
                className={heroButtonOutline}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" /> Ask on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

const Origins: React.FC = () => (
  <section aria-labelledby="origins-heading" className="border-b border-marigold/25 bg-ivory py-24">
    <div className="container">
      <Heading
        eyebrow="Craft & care"
        title="What goes into every gift"
        id="origins-heading"
        align="center"
        italicIntro
        intro="Quiet attention to what we choose, how we make it and how it arrives."
      />
      <ul className="grid gap-8 md:grid-cols-3">
        {originsPillars.map((pillar) => (
          <li key={pillar.title} className="deckle flex flex-col justify-between p-8">
            <div>
              <span className="mb-3 block font-label text-xs uppercase tracking-[0.1em] text-marigold-text">
                {pillar.label}
              </span>
              <h3 className="mb-3 font-heading text-2xl text-cocoa">{pillar.title}</h3>
              <p className="text-xs font-normal leading-relaxed text-ink/75">{pillar.body}</p>
            </div>
            <p className="mt-6 border-t border-marigold/20 pt-4 font-label text-[0.6875rem] uppercase tracking-wider text-primary">
              {pillar.foot}
            </p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

const ContactBand: React.FC<Props> = ({ settings }) => {
  const whatsapp = whatsappHref(settings.whatsappNumber, 'Hi, I would like help choosing gifts.')
  const tel = telHref(settings.phone)
  if (!whatsapp && !tel) return null
  return (
    <section aria-labelledby="help-heading" className="container py-24">
      <div className="flex flex-col items-start justify-between gap-6 border border-marigold/60 bg-cocoa px-6 py-10 text-cream sm:flex-row sm:items-center sm:px-12 rounded-3xl">
        <div>
          <h2
            id="help-heading"
            className="font-heading text-3xl font-normal tracking-tight text-marigold-light"
          >
            Not sure what to pick?
          </h2>
          <p className="mt-1 font-normal text-cream/80">
            Tell us the occasion and budget, and we will suggest options.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {whatsapp && (
            <a
              href={whatsapp}
              className={cn(
                buttonVariants({ size: 'lg' }),
                'border-marigold bg-marigold text-cocoa hover:bg-marigold-light',
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" /> Ask on WhatsApp
            </a>
          )}
          {tel && (
            <a
              href={tel}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'border-cream/50 text-cream hover:border-marigold hover:text-marigold',
              )}
            >
              <Phone className="size-4" /> Call us
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

export const Home: React.FC<Props> = (props) => {
  const usingSampleContent =
    props.data.categories.length === 0 ||
    (props.data.collections.every((c) => c.products.length === 0) && props.data.latest.length === 0)

  return (
    <>
      {usingSampleContent && (
        <p
          role="note"
          className="border-b border-marigold/40 bg-accent px-4 py-2 text-center text-sm text-cocoa"
        >
          Preview shell: the categories and products below are samples. Add real ones in the admin
          and they replace these.
        </p>
      )}
      <Hero {...props} />
      <Occasions {...props} />
      <Categories {...props} />
      <Collections {...props} />
      <NewArrivals {...props} />
      <Ritual {...props} />
      <HowItWorks />
      <Bespoke {...props} />
      <Origins />
      <div className="bg-ivory py-24">
        <FAQBlock
          blockType="faq"
          heading="Common questions"
          items={homeFaqs.map((faq) => ({ ...faq }))}
        />
      </div>
      <ContactBand {...props} />
    </>
  )
}
