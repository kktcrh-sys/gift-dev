import type React from 'react'
import { docPath, type LinkableCollection } from '@/utilities/docPath'

import { getCachedRedirects } from '@/utilities/getRedirects'
import { notFound, redirect } from 'next/navigation'

interface Props {
  disableNotFound?: boolean
  url: string
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url }) => {
  const redirects = await getCachedRedirects()()

  const redirectItem = redirects.find((redirect) => redirect.from === url)

  if (redirectItem) {
    if (redirectItem.to?.url) {
      redirect(redirectItem.to.url)
    }

    let redirectUrl: string

    const reference = redirectItem.to?.reference
    const collection = reference?.relationTo as LinkableCollection | undefined

    // getRedirects loads references at depth 1, so the target doc is populated here
    if (collection && typeof reference?.value === 'object' && reference.value?.slug) {
      redirectUrl = docPath(collection, reference.value.slug)
    } else {
      redirectUrl = ''
    }

    if (redirectUrl) redirect(redirectUrl)
  }

  if (disableNotFound) return null

  notFound()
}
