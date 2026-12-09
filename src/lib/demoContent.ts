import type { PriceMode } from '@/lib/config'

/**
 * Sample content for the home page shell, shown only where the database has no real
 * content yet. Every name and price here is a placeholder, not a real product.
 */

export type DemoTone = string // full Tailwind gradient classes, kept literal so Tailwind sees them

export const demoCategories: { name: string; tone: DemoTone }[] = [
  { name: 'Festive hampers', tone: 'from-amber-200 to-rose-200' },
  { name: 'Dry fruits & sweets', tone: 'from-orange-200 to-amber-100' },
  { name: 'Desk & office', tone: 'from-sky-200 to-indigo-100' },
  { name: 'Home & décor', tone: 'from-rose-200 to-fuchsia-100' },
  { name: 'Drinkware', tone: 'from-teal-200 to-emerald-100' },
  { name: 'Wellness', tone: 'from-lime-200 to-emerald-100' },
]

export const demoOccasions = [
  'Diwali',
  'Weddings',
  'Work anniversaries',
  'Birthdays',
  'Raksha Bandhan',
  'New Year',
]

export const demoRecipients = ['Employees', 'Clients', 'Family', 'Partners']

export const demoBudgets = ['Under ₹500', '₹500 – ₹1,000', '₹1,000 – ₹2,500', '₹2,500 & above']

export type DemoProduct = {
  id: string
  name: string
  blurb: string
  price?: number
  priceMode: PriceMode
  moq?: number
  tone: DemoTone
}

export const demoCollection = {
  title: 'Diwali gifts',
  description: 'A sample collection. Create real ones under Collections in the admin.',
  products: [
    {
      id: 'demo-1',
      name: 'Festive dry fruit box',
      blurb: 'Assorted nuts in a keepsake box',
      price: 1299,
      priceMode: 'startingFrom',
      moq: 25,
      tone: 'from-amber-200 to-orange-100',
    },
    {
      id: 'demo-2',
      name: 'Brass diya set',
      blurb: 'Set of four with gift wrap',
      price: 899,
      priceMode: 'exact',
      moq: 20,
      tone: 'from-yellow-200 to-amber-100',
    },
    {
      id: 'demo-3',
      name: 'Mithai & chocolate hamper',
      blurb: 'Sweets and a message card',
      price: 1799,
      priceMode: 'startingFrom',
      moq: 15,
      tone: 'from-rose-200 to-orange-100',
    },
    {
      id: 'demo-4',
      name: 'Premium corporate hamper',
      blurb: 'Logo branding available',
      priceMode: 'onRequest',
      moq: 50,
      tone: 'from-indigo-200 to-sky-100',
    },
  ] satisfies DemoProduct[],
}

export const howItWorks = [
  {
    title: 'Browse and shortlist',
    body: 'Explore by occasion, recipient or budget, and add what you like to your enquiry list.',
  },
  {
    title: 'Send one enquiry',
    body: 'Set quantities, add your dates and budget, and send it in one go. Or ask on WhatsApp.',
  },
  {
    title: 'Get your quote',
    body: 'Our team replies with a quote, including customisation and delivery. No payment online.',
  },
] as const

export const homeFaqs = [
  {
    question: 'Do I pay on the website?',
    answer:
      'No. There is no cart or checkout. You send an enquiry, our team replies with a quote, and payment is arranged with them directly.',
  },
  {
    question: 'Can gifts be customised?',
    answer:
      'Many products list customisation options, such as logo branding or a message card, on their page. Mention what you need in your enquiry.',
  },
  {
    question: 'Are there bulk prices?',
    answer:
      'Products show their minimum order quantity and, where available, lower prices for larger orders. The quote confirms the final price.',
  },
  {
    question: 'Do the prices include GST?',
    answer: 'Prices on the site are shown including GST, and are labelled as such.',
  },
] as const

/** Placeholder copy for the "Made to be opened" section. Replace with the client's own wording. */
export const ritualSteps = [
  {
    kicker: 'Your message',
    title: 'A note that sounds like you',
    body: 'Add a personal note or a branded message card to every gift on your list.',
    phase: 'Phase 01 • Your message',
    caption: 'A few warm words make the gift feel personal.',
  },
  {
    kicker: 'The wrapping',
    title: 'Packed with care',
    body: 'Each gift is packed and tied so that opening it feels like part of the occasion.',
    phase: 'Phase 02 • The wrapping',
    caption: 'Ribbon, tissue and a careful fold: the first impression.',
  },
  {
    kicker: 'The handover',
    title: 'Ready to give',
    body: 'Everything arrives together, so a whole team or guest list can be gifted without extra work.',
    phase: 'Phase 03 • The handover',
    caption: 'One delivery, ready to hand over.',
  },
]

/** Placeholder copy for the "What goes into every gift" section. Replace with the client's own wording. */
export const originsPillars = [
  {
    label: 'Principle 01',
    title: 'Chosen with care',
    body: 'Every gift in the catalogue is picked for quality, usefulness and how well it presents.',
    foot: 'Selected by our team',
  },
  {
    label: 'Principle 02',
    title: 'Made to your brief',
    body: 'Branding, message cards and packaging are matched to your occasion and your budget.',
    foot: 'Personalisation on request',
  },
  {
    label: 'Principle 03',
    title: 'Delivered ready',
    body: 'Gifts are packed to arrive in good condition, with delivery planned around your date.',
    foot: 'Quoted with your enquiry',
  },
]
