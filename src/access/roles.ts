import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

import type { Role } from '@/lib/config'
import type { User } from '@/payload-types'

/**
 * Who can do what. Change a rule here and it changes everywhere.
 *
 *                                      owner  admin  editor  sales
 *  Users: create / delete / roles       yes    -      -       -
 *  Users: edit their own profile        yes    yes    yes     yes
 *  Site settings, redirects             yes    yes    -       -
 *  Products, categories, collections,
 *  tags, banners, pages, media, nav     yes    yes    yes     read only
 *  Enquiries: create, read, update      yes    yes    yes     yes
 *  Enquiries: delete                    yes    -      -       -
 */
type MaybeUser = { roles?: User['roles'] | null } | null | undefined

export const hasRole = (user: MaybeUser, roles: readonly Role[]): boolean =>
  Boolean(user?.roles?.some((role) => roles.includes(role)))

export const OWNER_ROLES: Role[] = ['owner']
export const MANAGER_ROLES: Role[] = ['owner', 'admin']
export const CONTENT_ROLES: Role[] = ['owner', 'admin', 'editor']
export const STAFF_ROLES: Role[] = ['owner', 'admin', 'editor', 'sales']

const userOf = (req: PayloadRequest) => req.user as MaybeUser

/** Only the owner: users, roles, deleting enquiries. */
export const isOwner: Access = ({ req }) => hasRole(userOf(req), OWNER_ROLES)

/** Owner and admin: site settings, redirects. */
export const isManager: Access = ({ req }) => hasRole(userOf(req), MANAGER_ROLES)

/** Owner, admin and editor: everything content-related. */
export const isContentEditor: Access = ({ req }) => hasRole(userOf(req), CONTENT_ROLES)

/** Any staff role, including sales. */
export const isStaff: Access = ({ req }) => hasRole(userOf(req), STAFF_ROLES)

/** Staff see drafts; the public sees published docs only. */
export const staffOrPublished: Access = ({ req }): boolean | Where =>
  hasRole(userOf(req), STAFF_ROLES) || { _status: { equals: 'published' } }

export const isOwnerField: FieldAccess = ({ req }) => hasRole(userOf(req), OWNER_ROLES)

/** Hide a collection from the admin menu for roles that can't use it. */
export const hiddenUnlessContentEditor = ({ user }: { user: unknown }) =>
  !hasRole(user as MaybeUser, CONTENT_ROLES)

export const hiddenUnlessManager = ({ user }: { user: unknown }) =>
  !hasRole(user as MaybeUser, MANAGER_ROLES)

export const hiddenUnlessOwner = ({ user }: { user: unknown }) =>
  !hasRole(user as MaybeUser, OWNER_ROLES)
