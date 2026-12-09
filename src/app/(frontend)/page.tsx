import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { Home } from '@/components/home/Home'
import { JsonLd } from '@/components/JsonLd'
import { getHomeData } from '@/lib/home'
import { buildMetadata, organizationJsonLd, websiteJsonLd } from '@/lib/seo'
import { getCachedGlobal } from '@/utilities/getGlobals'
import PageTemplate, { generateMetadata as generatePageMetadata } from './[slug]/page'

/** A published CMS page with the slug "home" takes over; until then the built-in home shows. */
const hasCmsHome = async () => {
  const payload = await getPayload({ config: configPromise })
  const { totalDocs } = await payload.count({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    overrideAccess: false,
  })
  return totalDocs > 0
}

export default async function HomePage() {
  const settings = await getCachedGlobal('site-settings', 1)()
  const structuredData = (
    <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(settings.siteName)]} />
  )

  if (await hasCmsHome()) {
    return (
      <>
        {structuredData}
        {await PageTemplate({ params: Promise.resolve({ slug: 'home' }) })}
      </>
    )
  }

  const data = await getHomeData()

  return (
    <>
      {structuredData}
      <Home data={data} settings={settings} />
    </>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  if (await hasCmsHome()) return generatePageMetadata({ params: Promise.resolve({ slug: 'home' }) })

  const settings = await getCachedGlobal('site-settings', 0)()
  return buildMetadata({
    title: `${settings.siteName} | Wedding & corporate gifts in India`,
    description:
      'Wedding and corporate gifts for weddings, teams and clients. Browse by occasion, recipient and budget, shortlist what you like and send one enquiry for a quote.',
    path: '/',
  })
}
