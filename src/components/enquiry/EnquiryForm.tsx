'use client'

import { Gift, MessageCircle, Phone, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useActionState, useEffect, useRef, useState } from 'react'

import { buttonVariants } from '@/components/ui/button-variants'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { submitEnquiry } from '@/app/(frontend)/enquiry/actions'
import { track } from '@/lib/analytics'
import { telHref, whatsappHref } from '@/lib/contact'
import { MAX_QUANTITY, type EnquiryState, type FieldName } from '@/lib/enquiry/schema'
import { cn } from '@/utilities/ui'
import { TurnstileWidget } from './TurnstileWidget'
import { enquiryListSize, useEnquiryList, type EnquiryItem } from './useEnquiryList'

type Props = {
  whatsappNumber?: string | null
  phone?: string | null
  turnstileSiteKey?: string
}

const initialState: EnquiryState = {}

const buttonBase = buttonVariants()
const buttonOutline = buttonVariants({ variant: 'outline' })

const QuantityInput: React.FC<{ item: EnquiryItem; onChange: (quantity: number) => void }> = ({
  item,
  onChange,
}) => {
  const [text, setText] = useState(String(item.quantity))
  return (
    <>
      <Label htmlFor={`qty-${item.productId}`} className="sr-only">
        Quantity of {item.name}
      </Label>
      <Input
        id={`qty-${item.productId}`}
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QUANTITY}
        value={text}
        className="h-10 w-24 text-base"
        onChange={(event) => {
          setText(event.target.value)
          const value = Number(event.target.value)
          if (Number.isInteger(value) && value >= 1) onChange(value)
        }}
        onBlur={() => setText(String(item.quantity))}
      />
    </>
  )
}

const Field: React.FC<{
  name: FieldName
  label: string
  error?: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}> = ({ name, label, error, hint, required, children }) => (
  <div className="space-y-1.5">
    <Label htmlFor={name}>
      {label}
      {required ? (
        <span aria-hidden className="text-destructive">
          {' '}
          *
        </span>
      ) : (
        <span className="font-normal text-muted-foreground"> (optional)</span>
      )}
    </Label>
    {children}
    {hint && !error && (
      <p id={`${name}-hint`} className="text-xs text-muted-foreground">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${name}-error`} className="text-sm text-destructive">
        {error}
      </p>
    )}
  </div>
)

export const EnquiryForm: React.FC<Props> = ({ whatsappNumber, phone, turnstileSiteKey }) => {
  const { items, remove, setQuantity } = useEnquiryList()
  const [state, formAction, pending] = useActionState(submitEnquiry, initialState)
  // An error goes away as soon as the visitor starts correcting that field
  const [touched, setTouched] = useState<{ state: EnquiryState; fields: string[] }>({
    state,
    fields: [],
  })

  // Analytics: the list was opened, and which fields (names only) stopped a submission
  const viewSent = useRef(false)
  useEffect(() => {
    if (viewSent.current) return
    viewSent.current = true
    track('view_enquiry_list', { item_count: enquiryListSize() })
  }, [])
  useEffect(() => {
    const fields = Object.keys(state.errors ?? {})
    if (state.message) fields.push('form')
    if (fields.length) track('enquiry_error', { fields: fields.join(',') })
  }, [state])
  const dismissed = touched.state === state ? touched.fields : []
  const errors = Object.fromEntries(
    Object.entries(state.errors ?? {}).filter(([field]) => !dismissed.includes(field)),
  ) as NonNullable<EnquiryState['errors']>
  const values = state.values ?? {}

  const describe = (name: FieldName, hint?: boolean) =>
    errors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined

  const whatsapp = whatsappHref(
    whatsappNumber,
    items.length
      ? `Hi, I would like a quote for:\n${items.map((item) => `- ${item.name} x ${item.quantity}`).join('\n')}`
      : 'Hi, I would like help choosing gifts.',
  )
  const tel = telHref(phone)

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
      <section aria-labelledby="list-heading">
        <h2
          id="list-heading"
          className="border-b border-marigold/30 pb-3 text-3xl font-normal text-cocoa"
        >
          Your gifts{' '}
          {items.length > 0 && <span className="text-muted-foreground">({items.length})</span>}
        </h2>

        {items.length === 0 ? (
          <div className="mt-4 border border-dashed border-marigold/50 bg-ivory p-8 text-center rounded-xl">
            <Gift className="mx-auto size-8 text-muted-foreground" strokeWidth={1.25} aria-hidden />
            <p className="mt-3 font-medium">Your list is empty</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Adding gifts is optional. Send the form and we will call you, or tap “Add to enquiry
              list” on any gift first.
            </p>
            <Link href="/#categories" className={cn(buttonOutline, 'mt-4')}>
              Browse gifts
            </Link>
          </div>
        ) : (
          <ul className="deckle mt-4 divide-y divide-marigold/25">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                <div className="relative size-16 shrink-0 overflow-hidden border border-marigold/30 bg-muted rounded-xl">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                  ) : (
                    <Gift
                      className="absolute inset-0 m-auto size-6 text-muted-foreground"
                      strokeWidth={1.25}
                      aria-hidden
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  {item.sku && <p className="text-xs text-muted-foreground">{item.sku}</p>}
                </div>
                <QuantityInput
                  item={item}
                  onChange={(quantity) => setQuantity(item.productId, quantity)}
                />
                <button
                  type="button"
                  onClick={() => remove(item.productId)}
                  className="inline-flex size-10 shrink-0 items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Trash2 className="size-4" aria-hidden />
                  <span className="sr-only">Remove {item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {errors.items && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {errors.items}
          </p>
        )}

        {(whatsapp || tel) && (
          <div className="deckle mt-6 p-5">
            <p className="eyebrow">Prefer to talk?</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonOutline}
                >
                  <MessageCircle className="size-4" aria-hidden /> Ask on WhatsApp
                </a>
              )}
              {tel && (
                <a href={tel} className={buttonOutline}>
                  <Phone className="size-4" aria-hidden /> Call us
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      <form
        action={formAction}
        className="space-y-5"
        noValidate
        aria-labelledby="form-heading"
        onChange={(event) => {
          const field = (event.target as unknown as { name?: string }).name
          if (field && !dismissed.includes(field))
            setTouched({ state, fields: [...dismissed, field] })
        }}
      >
        <h2
          id="form-heading"
          className="border-b border-marigold/30 pb-3 text-3xl font-normal text-cocoa"
        >
          Your details
        </h2>

        {state.message && (
          <p role="alert" className="border border-destructive/40 bg-destructive/10 p-3 text-sm rounded-xl">
            {state.message}
          </p>
        )}

        <input
          type="hidden"
          name="items"
          value={JSON.stringify(items.map(({ productId, quantity }) => ({ productId, quantity })))}
        />

        {/* Hidden trap for bots: people never see or fill this in */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="name" label="Your name" required error={errors.name}>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              defaultValue={values.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={describe('name')}
              required
            />
          </Field>
          <Field name="phone" label="Phone" required error={errors.phone}>
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              defaultValue={values.phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={describe('phone')}
              required
            />
          </Field>
          <Field name="email" label="Email" error={errors.email}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={values.email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describe('email')}
            />
          </Field>
          <Field name="company" label="Company" error={errors.company}>
            <Input
              id="company"
              name="company"
              autoComplete="organization"
              defaultValue={values.company}
              aria-invalid={Boolean(errors.company)}
              aria-describedby={describe('company')}
            />
          </Field>
          <Field
            name="budget"
            label="Budget"
            hint="For example ₹50,000 in total, or ₹1,000 per gift"
            error={errors.budget}
          >
            <Input
              id="budget"
              name="budget"
              defaultValue={values.budget}
              aria-invalid={Boolean(errors.budget)}
              aria-describedby={describe('budget', true)}
            />
          </Field>
          <Field name="dateNeeded" label="Needed by" error={errors.dateNeeded}>
            <Input
              id="dateNeeded"
              name="dateNeeded"
              type="date"
              defaultValue={values.dateNeeded}
              aria-invalid={Boolean(errors.dateNeeded)}
              aria-describedby={describe('dateNeeded')}
            />
          </Field>
        </div>

        <Field
          name="message"
          label="Message"
          error={errors.message}
          hint="Occasion, branding or delivery details, anything that helps us quote"
        >
          <Textarea
            id="message"
            name="message"
            rows={5}
            defaultValue={values.message}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={describe('message', true)}
          />
        </Field>

        {turnstileSiteKey && <TurnstileWidget siteKey={turnstileSiteKey} />}

        <div className="space-y-3">
          <button
            type="submit"
            disabled={pending}
            className={cn(buttonBase, 'w-full disabled:opacity-60 sm:w-auto')}
          >
            {pending ? 'Sending…' : 'Send enquiry'}
          </button>
          <p className="text-xs text-muted-foreground">
            No payment now. Our team replies with a quote. We only use your details to answer this
            enquiry.
          </p>
        </div>
      </form>
    </div>
  )
}
