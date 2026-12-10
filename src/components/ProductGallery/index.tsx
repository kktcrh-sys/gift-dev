'use client'

import React, { useState } from 'react'

import type { Media as MediaDoc } from '@/payload-types'

import { TileArt } from '@/components/home/TileArt'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

/** Main photo with clickable thumbnails. Shows just the photo when there is only one. */
export const ProductGallery: React.FC<{ images: MediaDoc[]; name?: string }> = ({
  images,
  name = '',
}) => {
  const [active, setActive] = useState(0)
  const current = images[active] ?? images[0]

  return (
    <div>
      <div className="deckle p-3">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {!current && <TileArt name={name} index={1} />}
          {current && (
            <Media
              key={current.id}
              resource={current}
              fill
              size="(min-width: 768px) 50vw, 100vw"
              priority={active === 0}
              imgClassName="object-cover"
            />
          )}
        </div>
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3" aria-label="Photos">
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden border bg-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-xl',
                  i === active ? 'border-primary' : 'border-marigold/40 hover:border-primary',
                )}
              >
                <Media resource={image} fill size="12vw" imgClassName="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
