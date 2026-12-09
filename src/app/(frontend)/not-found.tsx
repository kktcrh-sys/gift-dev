import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="container py-28 text-center">
      <p className="eyebrow mb-3">Error 404</p>
      <h1 className="text-4xl font-normal tracking-tight text-midnight sm:text-5xl">
        This page could not be found.
      </h1>
      <Button asChild variant="default" className="mt-8">
        <Link href="/">Go home</Link>
      </Button>
    </div>
  )
}
