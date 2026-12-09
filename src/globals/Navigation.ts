import type { ArrayField, GlobalConfig } from 'payload'

import { anyone } from '@/access/anyone'
import { isContentEditor } from '@/access/roles'
import { link } from '@/fields/link'
import { revalidateGlobal } from './revalidateGlobal'

const links = (name: string, maxRows: number): ArrayField => ({
  name,
  type: 'array',
  fields: [link({ appearances: false })],
  maxRows,
  admin: {
    initCollapsed: true,
    components: {
      RowLabel: '@/globals/RowLabel#RowLabel',
    },
  },
})

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  access: {
    read: anyone,
    update: isContentEditor,
  },
  fields: [links('headerLinks', 8), links('footerLinks', 12)],
  hooks: {
    afterChange: [revalidateGlobal],
  },
}
