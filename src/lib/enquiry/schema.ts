import { z } from 'zod'

export const MAX_ITEMS = 50
export const MAX_QUANTITY = 100000

const item = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(MAX_QUANTITY),
})

const today = () => new Date().toISOString().slice(0, 10)

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100, 'That name is too long'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s().-]{6,19}$/, 'Enter a phone number we can call, for example 98765 43210'),
  email: z
    .union([z.literal(''), z.email('That email address does not look right').max(200)])
    .optional(),
  company: z.string().trim().max(120, 'That is too long').optional(),
  budget: z.string().trim().max(100, 'That is too long').optional(),
  dateNeeded: z
    .union([z.literal(''), z.iso.date('Pick a valid date')])
    .refine((value) => !value || value >= today(), 'Pick a date from today onwards')
    .optional(),
  message: z.string().trim().max(2000, 'Please keep the message under 2,000 characters').optional(),
  // Gifts are optional: a name and phone number are enough for sales to call back
  items: z.array(item).max(MAX_ITEMS, `You can add up to ${MAX_ITEMS} gifts to one enquiry`),
})

export type EnquiryInput = z.infer<typeof enquirySchema>

export const FIELD_NAMES = [
  'name',
  'phone',
  'email',
  'company',
  'budget',
  'dateNeeded',
  'message',
  'items',
] as const
export type FieldName = (typeof FIELD_NAMES)[number]

/** What the form gets back from the server action. */
export type EnquiryState = {
  message?: string
  errors?: Partial<Record<FieldName, string>>
  /** What the visitor typed, so a failed submit doesn't wipe the form. */
  values?: Partial<Record<Exclude<FieldName, 'items'>, string>>
}
