import React from 'react'

import type { FAQBlock as FAQBlockProps } from '@/payload-types'

import { JsonLd } from '@/components/JsonLd'
import { faqJsonLd } from '@/lib/seo'

export const FAQBlock: React.FC<FAQBlockProps> = ({ heading, items }) => (
  <section className="container max-w-3xl">
    {items?.length ? <JsonLd data={faqJsonLd(items)} /> : null}
    {heading && (
      <h2 className="mb-8 border-b border-marigold/30 pb-5 text-3xl font-normal text-cocoa sm:text-4xl">
        {heading}
      </h2>
    )}
    <div className="divide-y divide-marigold/30 border-y border-marigold/30">
      {items?.map((item, i) => (
        <details key={item.id ?? i} className="group py-4">
          <summary className="cursor-pointer list-none font-heading text-xl text-cocoa flex justify-between gap-4">
            {item.question}
            <span aria-hidden className="transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 whitespace-pre-line font-normal leading-relaxed text-ink/75">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  </section>
)
