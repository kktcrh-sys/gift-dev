import React from 'react'

import type { Banner } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'

/** Optional promo strip above a listing (admin: Banners, placement "Listing top"). */
export const ListingBanner: React.FC<{ banner: Banner | null }> = ({ banner }) => {
  if (!banner || typeof banner.desktopImage !== 'object') return null
  const mobile = typeof banner.mobileImage === 'object' ? banner.mobileImage : banner.desktopImage

  return (
    <section aria-label={banner.headline} className="relative mb-6 overflow-hidden rounded-xl">
      <div className="relative hidden aspect-[4/1] md:block">
        <Media resource={banner.desktopImage} fill size="100vw" imgClassName="object-cover" />
      </div>
      <div className="relative aspect-[3/2] md:hidden">
        <Media resource={mobile} fill size="100vw" imgClassName="object-cover" />
      </div>
      <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/60 to-transparent p-4 sm:p-6">
        <div className="text-white">
          <p className="text-xl font-semibold sm:text-2xl">{banner.headline}</p>
          {banner.link && (
            <CMSLink
              {...banner.link}
              appearance="default"
              className="mt-2 bg-white text-black hover:bg-white/90"
            />
          )}
        </div>
      </div>
    </section>
  )
}
