import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { anyone } from '@/access/anyone'
import { isManager } from '@/access/roles'
import { BRAND_NAME, DEFAULT_GST_LABEL } from '@/lib/config'
import { revalidateGlobal } from './revalidateGlobal'

// wa.me needs the full international number as digits only, e.g. 919876543210
const whatsappDigits: TextFieldSingleValidation = (value) =>
  !value || /^\d{10,15}$/.test(value) ? true : 'Digits only, with country code, e.g. 919876543210'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: anyone,
    update: isManager,
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      defaultValue: BRAND_NAME,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      type: 'collapsible',
      label: 'Contact',
      fields: [
        {
          name: 'whatsappNumber',
          type: 'text',
          validate: whatsappDigits,
          admin: {
            description: 'Used by "Ask on WhatsApp". Digits with country code, e.g. 919876543210.',
          },
        },
        {
          name: 'phone',
          type: 'text',
          admin: { description: 'Used by "Call us", e.g. +91 98765 43210.' },
        },
        {
          name: 'email',
          type: 'email',
          admin: { description: 'Public contact email shown on the site.' },
        },
      ],
    },
    {
      name: 'gstLabel',
      label: 'GST label',
      type: 'text',
      required: true,
      defaultValue: DEFAULT_GST_LABEL,
      admin: { description: 'Shown next to every price.' },
    },
    {
      type: 'collapsible',
      label: 'Footer',
      fields: [
        {
          name: 'footerText',
          type: 'textarea',
          admin: { description: 'Short line about the business.' },
        },
        { name: 'address', type: 'textarea' },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateGlobal],
  },
}
