import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { CookieSettingsButton } from '@/components/Analytics/CookieSettingsButton'
import { buttonVariants } from '@/components/ui/button-variants'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { telHref, whatsappHref } from '@/lib/contact'
import { getCachedGlobal } from '@/utilities/getGlobals'

export async function Footer() {
  const [navigation, settings] = await Promise.all([
    getCachedGlobal('navigation', 1)(),
    getCachedGlobal('site-settings', 1)(),
  ])

  const navItems = navigation?.footerLinks || []
  const whatsapp = whatsappHref(settings.whatsappNumber)
  const tel = telHref(settings.phone)
  const itemClasses =
    'inline-flex items-center gap-2 text-sandstone/80 transition-colors hover:text-gold'
  const linkClass = 'text-sandstone/80 transition-colors hover:text-gold'
  const headClass = 'eyebrow mb-2 !text-gold !tracking-[0.22em]'

  return (
    <footer className="mt-auto border-t border-gold/40 bg-midnight text-sandstone">
      <div className="container pt-20">
        <div className="mb-16 grid items-center gap-8 border-b border-gold/25 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-2 !text-gold">Enquiries</p>
            <h2 className="font-heading text-2xl font-normal text-gold-light sm:text-3xl">
              Planning gifts for a team or a celebration?
            </h2>
            <p className="mt-1 text-xs font-light text-sandstone/70">
              Shortlist what you like and send one enquiry. Our team replies with a quote.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link
              href="/enquiry"
              className={`${buttonVariants({ size: 'lg' })} border-gold bg-gold text-midnight hover:bg-gold-light`}
            >
              Start an enquiry
            </Link>
          </div>
        </div>
      </div>
      <div className="container grid gap-10 pb-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-3">
          <Link href="/" aria-label={`${settings.siteName} home`}>
            <Logo settings={settings} className="!text-gold-light" />
          </Link>
          {settings.footerText && (
            <p className="text-sm font-light leading-relaxed text-sandstone/70">
              {settings.footerText}
            </p>
          )}
        </div>

        <nav aria-label="Shop" className="flex flex-col gap-2 text-sm">
          <h2 className={headClass}>Shop</h2>
          <Link href="/#occasions" className={linkClass}>
            Occasions
          </Link>
          <Link href="/#categories" className={linkClass}>
            Categories
          </Link>
          <Link href="/#collections" className={linkClass}>
            Collections
          </Link>
          <Link href="/#how-it-works" className={linkClass}>
            How it works
          </Link>
        </nav>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <h2 className={headClass}>Explore</h2>
          {navItems.length ? (
            navItems.map(({ link, id }) => <CMSLink key={id} {...link} className={linkClass} />)
          ) : (
            <>
              <Link href="/#categories" className={linkClass}>
                Categories
              </Link>
              <Link href="/#collections" className={linkClass}>
                Collections
              </Link>
              <Link href="/search" className={linkClass}>
                Search
              </Link>
            </>
          )}
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <h2 className={headClass}>Contact</h2>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={itemClasses}>
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
          )}
          {tel && (
            <a href={tel} className={itemClasses}>
              <Phone className="size-4" aria-hidden /> {settings.phone}
            </a>
          )}
          {settings.email && (
            <a href={`mailto:${settings.email}`} className={itemClasses}>
              <Mail className="size-4" aria-hidden /> {settings.email}
            </a>
          )}
          {settings.address && (
            <p className="inline-flex items-start gap-2 whitespace-pre-line text-sandstone/60">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {settings.address}
            </p>
          )}
          {!whatsapp && !tel && !settings.email && !settings.address && (
            <p className="text-sandstone/60">
              Contact details are added under Site Settings in the admin.
            </p>
          )}
        </div>
      </div>
      <div className="border-t border-gold/25">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-5 font-label text-[0.6875rem] tracking-wider text-sandstone/60">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. Prices shown{' '}
            {settings.gstLabel || 'incl. GST'}.
          </p>
          <CookieSettingsButton className="underline underline-offset-2 hover:text-sandstone focus-visible:outline-2 focus-visible:outline-ring" />
        </div>
      </div>
    </footer>
  )
}
