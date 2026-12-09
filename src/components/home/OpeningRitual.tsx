'use client'

import React, { useState } from 'react'

import { cn } from '@/utilities/ui'

const ROMAN = ['I', 'II', 'III', 'IV']

type Step = { kicker: string; title: string; body: string; phase: string; caption: string }

/**
 * A photo (passed as children) with a caption card, beside three steps. Picking a step
 * highlights it and changes the caption; nothing is saved.
 */
export const OpeningRitual: React.FC<{ steps: Step[]; children: React.ReactNode }> = ({
  steps,
  children,
}) => {
  const [active, setActive] = useState(0)
  const current = steps[active]

  return (
    <div className="grid items-center gap-12 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <div className="relative border border-marigold/40 bg-white p-3 shadow-xl rounded-3xl">
          {children}
          <div className="absolute inset-x-6 bottom-6 border border-marigold/40 bg-ivory/95 p-4 shadow-lg backdrop-blur-md rounded-2xl">
            <span className="mb-0.5 block font-label text-[0.6875rem] uppercase tracking-[0.1em] text-marigold-text">
              {current.phase}
            </span>
            <p aria-live="polite" className="font-heading text-lg italic text-cocoa">
              {current.caption}
            </p>
          </div>
        </div>
      </div>
      <ol className="space-y-6 lg:col-span-6">
        {steps.map((step, i) => {
          const isActive = i === active
          return (
            <li key={step.title}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(i)}
                className={cn(
                  'flex w-full items-start gap-6 bg-ivory p-6 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-ring',
                  isActive
                    ? 'border-2 border-primary'
                    : 'border border-marigold/35 bg-ivory/70 hover:border-primary rounded-xl',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-12 shrink-0 items-center justify-center border border-marigold font-heading text-xl font-bold rounded-xl',
                    isActive ? 'bg-primary text-marigold-light' : 'bg-cream text-primary',
                  )}
                >
                  {ROMAN[i]}
                </span>
                <span>
                  <span className="eyebrow mb-1 block !tracking-[0.1em]">{step.kicker}</span>
                  <span className="mb-1.5 block font-heading text-2xl leading-tight text-cocoa">
                    {step.title}
                  </span>
                  <span className="block text-sm font-normal leading-relaxed text-ink/75">
                    {step.body}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
