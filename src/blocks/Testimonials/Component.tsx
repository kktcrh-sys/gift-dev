import React from 'react'

import type { TestimonialsBlock as TestimonialsBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'

export const TestimonialsBlock: React.FC<TestimonialsBlockProps> = ({ heading, items }) => (
  <section className="container">
    {heading && <h2 className="text-2xl font-semibold mb-6">{heading}</h2>}
    <ul className="grid gap-6 md:grid-cols-3">
      {items?.map((item, i) => (
        <li key={item.id ?? i}>
          <figure className="h-full rounded-lg border border-border bg-card p-6">
            <blockquote className="text-lg">“{item.quote}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3 text-sm">
              {item.photo && typeof item.photo === 'object' && (
                <Media
                  resource={item.photo}
                  imgClassName="h-10 w-10 rounded-full object-cover"
                  size="40px"
                />
              )}
              <span>
                <span className="font-medium">{item.name}</span>
                {item.company && <span className="text-muted-foreground">, {item.company}</span>}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  </section>
)
