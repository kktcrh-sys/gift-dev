import { Menu, Phone } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { AnnouncementBar } from '@/Header/AnnouncementBar'
import { EnquiryBadge } from '@/components/enquiry/EnquiryBadge'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon'
import { telHref, whatsappHref } from '@/lib/contact'
import { getCachedGlobal } from '@/utilities/getGlobals'

// Shown until the client adds links under Navigation in the admin
const fallbackLinks = [
  { label: 'Occasions', href: '/#occasions' },
  { label: 'Categories', href: '/#categories' },
  { label: 'Collections', href: '/#collections' },
  { label: 'How it works', href: '/#how-it-works' },
]

const linkClasses =
  'border-b-2 border-transparent px-1 py-2 font-label text-sm font-bold text-ink/85 transition-colors hover:border-marigold hover:text-primary focus-visible:outline-2 focus-visible:outline-ring'

const iconButton =
  'inline-flex h-10 items-center justify-center gap-2 px-2 text-ink/80 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring'

export async function Header() {
  const [navigation, settings] = await Promise.all([
    getCachedGlobal('navigation', 1)(),
    getCachedGlobal('site-settings', 1)(),
  ])

  const cmsLinks = navigation?.headerLinks ?? []
  const whatsapp = whatsappHref(settings.whatsappNumber)
  const tel = telHref(settings.phone)

  const links = cmsLinks.length
    ? cmsLinks.map(({ link, id }) => (
        <CMSLink key={id} {...link} appearance="inline" className={linkClasses} />
      ))
    : fallbackLinks.map(({ label, href }) => (
        <Link key={href} href={href} className={linkClasses}>
          {label}
        </Link>
      ))

  return (
    <>
      <AnnouncementBar whatsappNumber={settings.whatsappNumber} />
      <header className="sticky top-0 z-30 border-b border-marigold/30 bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/85">
        <div className="container grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-2 sm:h-20 sm:gap-4 lg:h-24">
          <div className="flex items-center">
            <nav aria-label="Main" className="hidden items-center gap-6 md:flex lg:gap-10">
              {links}
            </nav>

            <details className="group relative md:hidden">
              <summary
                className={`${iconButton} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
              >
                <Menu className="size-5" aria-hidden />
                <span className="sr-only">Menu</span>
              </summary>
              <nav
                aria-label="Mobile"
                className="absolute left-0 top-12 flex w-60 flex-col gap-1 border border-marigold/40 bg-ivory p-4 shadow-xl rounded-2xl"
              >
                {links}
              </nav>
            </details>
          </div>

          <Link
            href="/"
            aria-label={`${settings.siteName} home`}
            className="group flex flex-col items-center text-center"
          >
            <Logo priority settings={settings} />
            <span className="mt-1 hidden font-label text-xs font-semibold tracking-wide text-marigold-text sm:block">
              Wedding &amp; corporate gifting
            </span>
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={iconButton}>
                <WhatsAppIcon className="size-5" />
                <span className="sr-only">Chat on WhatsApp</span>
              </a>
            )}
            {tel && (
              <a href={tel} className={iconButton}>
                <Phone className="size-4" aria-hidden />
                <span className="sr-only">Call us</span>
              </a>
            )}
            <EnquiryBadge />
          </div>
        </div>
      </header>
    </>
  )
}
