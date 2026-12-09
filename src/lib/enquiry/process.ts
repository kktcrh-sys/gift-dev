import { createHmac, randomUUID } from 'node:crypto'

import { enquiryPool, readPool } from './db'
import type { EmailProduct } from './email'
import {
  enquirySchema,
  FIELD_NAMES,
  type EnquiryInput,
  type EnquiryState,
  type FieldName,
} from './schema'
import { verifyTurnstile } from './turnstile'

/** One visitor can send this many enquiries per hour; the whole site, this many (flood guard). */
const PER_VISITOR_PER_HOUR = 5
const SITE_WIDE_PER_HOUR = 200

export type ProcessInput = {
  fields: Record<string, string>
  itemsJson: string
  ip: string
  sourcePage: string
  turnstileToken?: string
}

export type ProcessResult =
  | { ok: true; id?: number; enquiry?: EnquiryInput; products?: EmailProduct[] }
  | { ok: false; state: EnquiryState }

const fail = (state: EnquiryState, input?: ProcessInput): ProcessResult => ({
  ok: false,
  state: { ...state, values: input ? pickValues(input.fields) : state.values },
})

const pickValues = (fields: Record<string, string>): EnquiryState['values'] => ({
  name: fields.name,
  phone: fields.phone,
  email: fields.email,
  company: fields.company,
  budget: fields.budget,
  dateNeeded: fields.dateNeeded,
  message: fields.message,
})

/** A one-way fingerprint of the visitor's IP address. The address itself is never stored. */
const fingerprint = (ip: string) =>
  createHmac('sha256', process.env.PAYLOAD_SECRET ?? 'dev-only')
    .update(ip)
    .digest('hex')
    .slice(0, 32)

/**
 * Handles a submitted enquiry, in this order:
 * 1. hidden trap field  2. Turnstile  3. rate limit  4. validation  5. saving.
 * Returns the saved enquiry, or the form state to show the visitor.
 */
export async function processEnquiry(input: ProcessInput): Promise<ProcessResult> {
  // 1. Bots fill in the hidden field. Pretend it worked and save nothing.
  if (input.fields.website) return { ok: true }

  // 2. Turnstile
  if (!(await verifyTurnstile(input.turnstileToken, input.ip))) {
    return fail({ message: 'We could not confirm you are a person. Please try again.' }, input)
  }

  // 3. Rate limit, counted in the database so it works across serverless instances
  const pool = enquiryPool()
  const ipHash = fingerprint(input.ip)
  const counts = await pool.query<{ visitor: number; everyone: number }>(
    `select count(*) filter (where ip_hash = $1)::int as visitor, count(*)::int as everyone
       from enquiries where created_at > now() - interval '1 hour'`,
    [ipHash],
  )
  if (
    counts.rows[0].visitor >= PER_VISITOR_PER_HOUR ||
    counts.rows[0].everyone >= SITE_WIDE_PER_HOUR
  ) {
    return fail(
      {
        message:
          'You have sent several enquiries in a short time. Please try again in an hour, or message us on WhatsApp.',
      },
      input,
    )
  }

  // 4. Validation
  let rawItems: unknown = []
  try {
    rawItems = input.itemsJson ? JSON.parse(input.itemsJson) : []
  } catch {
    return fail(
      {
        errors: {
          items: 'Your list could not be read. Please remove the items and add them again.',
        },
      },
      input,
    )
  }
  const parsed = enquirySchema.safeParse({ ...input.fields, items: rawItems })
  if (!parsed.success) {
    const errors: EnquiryState['errors'] = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]
      if (
        typeof key === 'string' &&
        (FIELD_NAMES as readonly string[]).includes(key) &&
        !errors[key as FieldName]
      ) {
        errors[key as FieldName] = issue.message
      }
    }
    return fail({ errors }, input)
  }
  const enquiry = parsed.data

  // Only published products can be enquired about (the shop's read-only login enforces this too)
  const ids = [...new Set(enquiry.items.map((item) => item.productId))]
  let products: EmailProduct[] = []
  if (ids.length) {
    const found = await readPool().query<EmailProduct>(
      `select id, name, sku from products where id = any($1::int[]) and _status = 'published'`,
      [ids],
    )
    products = found.rows
    if (products.length !== ids.length) {
      return fail(
        {
          errors: {
            items:
              'One of the gifts in your list is no longer available. Please remove it and try again.',
          },
        },
        input,
      )
    }
  }

  // 5. Save the enquiry and its items in ONE statement: all or nothing, and a single database round trip
  try {
    const saved = await pool.query<{ id: number }>(
      `with e as (
         insert into enquiries (name, company, phone, email, budget, date_needed, message, source_page, status, ip_hash)
         values ($1, $2, $3, $4, $5, $6, $7, $8, 'new', $9) returning id
       ), i as (
         insert into enquiries_items (_order, _parent_id, id, product_id, quantity)
         select t.item_order, e.id, t.item_id, t.product_id, t.quantity
           from e, unnest($10::int[], $11::text[], $12::int[], $13::numeric[]) as t(item_order, item_id, product_id, quantity)
       )
       select id from e`,
      [
        enquiry.name,
        enquiry.company || null,
        enquiry.phone,
        enquiry.email || null,
        enquiry.budget || null,
        enquiry.dateNeeded ? new Date(`${enquiry.dateNeeded}T00:00:00.000Z`) : null,
        enquiry.message || null,
        input.sourcePage.slice(0, 200),
        ipHash,
        enquiry.items.map((_, index) => index + 1),
        enquiry.items.map(() => randomUUID().replace(/-/g, '').slice(0, 24)),
        enquiry.items.map((item) => item.productId),
        enquiry.items.map((item) => item.quantity),
      ],
    )
    return { ok: true, id: saved.rows[0].id, enquiry, products }
  } catch (error) {
    console.error('Saving an enquiry failed:', error instanceof Error ? error.message : error)
    return fail(
      {
        message:
          'Something went wrong on our side and your enquiry was not saved. Please try again, or message us on WhatsApp.',
      },
      input,
    )
  }
}
