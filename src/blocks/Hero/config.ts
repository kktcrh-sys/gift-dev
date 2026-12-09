import type { Block, GroupField } from 'payload'

import { hero } from '@/heros/config'

/** The template's hero fields, as a layout block. */
export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  fields: (hero as GroupField).fields,
  labels: { singular: 'Hero', plural: 'Heroes' },
}
