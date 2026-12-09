import type {
  Access,
  CollectionBeforeChangeHook,
  CollectionBeforeDeleteHook,
  CollectionBeforeValidateHook,
  CollectionConfig,
} from 'payload'
import { APIError, type Payload } from 'payload'

import {
  hasRole,
  hiddenUnlessOwner,
  isOwner,
  isOwnerField,
  isStaff,
  OWNER_ROLES,
} from '@/access/roles'
import { ROLES } from '@/lib/config'
import type { User } from '@/payload-types'

const ownerOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user as User, OWNER_ROLES)) return true
  return { id: { equals: user.id } }
}

/** Staff passwords are the only lock on a public login: require a long one when it is set or changed. */
const MIN_PASSWORD_LENGTH = 12
const longPassword: CollectionBeforeValidateHook<User> = ({ data }) => {
  const password = (data as { password?: unknown } | undefined)?.password
  if (typeof password === 'string' && password.length < MIN_PASSWORD_LENGTH) {
    throw new APIError(`Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`, 400)
  }
  return data
}

/** The very first account is always the owner, so nobody can lock themselves out. */
const firstUserIsOwner: CollectionBeforeChangeHook<User> = async ({ data, operation, req }) => {
  if (operation !== 'create') return data
  const { totalDocs } = await req.payload.count({ collection: 'users', req })
  if (totalDocs === 0) return { ...data, roles: ['owner'] }
  return data
}

const otherOwners = async (payload: Payload, excludeId: number | string) => {
  const { totalDocs } = await payload.count({
    collection: 'users',
    where: { and: [{ roles: { equals: 'owner' } }, { id: { not_equals: excludeId } }] },
    overrideAccess: true,
  })
  return totalDocs as number
}

/** There must always be at least one owner, or nobody could manage users again. */
const keepOneOwnerOnChange: CollectionBeforeChangeHook<User> = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update' || !originalDoc) return data
  const wasOwner = originalDoc.roles?.includes('owner')
  const stillOwner = data.roles ? data.roles.includes('owner') : wasOwner
  if (wasOwner && !stillOwner && (await otherOwners(req.payload, originalDoc.id)) === 0) {
    throw new APIError('There must be at least one owner. Make someone else an owner first.', 400)
  }
  return data
}

const keepOneOwnerOnDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const doc = await req.payload.findByID({
    collection: 'users',
    id,
    depth: 0,
    overrideAccess: true,
  })
  if (doc.roles?.includes('owner') && (await otherOwners(req.payload, id)) === 0) {
    throw new APIError('The last owner cannot be deleted.', 400)
  }
}

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    // Anyone with a staff role can sign in to the admin panel
    admin: ({ req }) => isStaff({ req }) === true,
    create: isOwner,
    delete: isOwner,
    read: ownerOrSelf,
    update: ownerOrSelf,
  },
  admin: {
    defaultColumns: ['name', 'email', 'roles'],
    useAsTitle: 'name',
    hidden: hiddenUnlessOwner,
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    // The admin is on the public internet: cookie only over HTTPS (plain http works locally)
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: ROLES.map((role) => ({
        label: role[0].toUpperCase() + role.slice(1),
        value: role,
      })),
      saveToJWT: true,
      access: {
        create: isOwnerField,
        update: isOwnerField,
      },
      admin: {
        description:
          'Owner: everything, including users. Admin: all content, site settings and redirects. Editor: content and enquiries, no settings. Sales: enquiries only. Only owners can delete enquiries.',
      },
    },
  ],
  hooks: {
    beforeValidate: [longPassword],
    beforeChange: [firstUserIsOwner, keepOneOwnerOnChange],
    beforeDelete: [keepOneOwnerOnDelete],
  },
  timestamps: true,
}
