import clsx from 'clsx'
import React from 'react'

import type { SiteSetting } from '@/payload-types'

import { Media } from '@/components/Media'

interface Props {
  className?: string
  priority?: boolean
  settings: Pick<SiteSetting, 'logo' | 'siteName'>
}

/** The logo from SiteSettings, or the site name until one is uploaded. */
export const Logo = ({ className, priority, settings }: Props) => {
  const { logo, siteName } = settings

  if (logo && typeof logo === 'object') {
    return (
      <Media
        resource={logo}
        priority={priority}
        imgClassName={clsx('h-9 w-auto max-w-[10rem] object-contain', className)}
        size="160px"
      />
    )
  }

  return (
    <span
      className={clsx(
        'font-heading text-2xl font-light uppercase leading-none tracking-[0.28em] text-midnight sm:text-3xl',
        className,
      )}
    >
      {siteName}
    </span>
  )
}
