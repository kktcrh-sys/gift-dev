/**
 * Makes an existing user the owner. Use once, when upgrading an account that was created
 * before the owner role existed:
 *
 *   OWNER_EMAIL=you@example.com npm run promote-owner
 *
 * Refuses to run if an owner already exists, so it can never be used to take over.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const email = process.env.OWNER_EMAIL
if (!email) {
  console.error('Set OWNER_EMAIL, e.g. OWNER_EMAIL=you@example.com npm run promote-owner')
  process.exit(1)
}

const payload = await getPayload({ config })

const owners = await payload.count({ collection: 'users', where: { roles: { equals: 'owner' } } })
if (owners.totalDocs > 0) {
  console.error('Refusing to run: an owner already exists. Owners manage roles in the admin panel.')
  process.exit(1)
}

const found = await payload.find({
  collection: 'users',
  where: { email: { equals: email } },
  limit: 1,
})
const user = found.docs[0]
if (!user) {
  console.error(`No user with the email ${email}.`)
  process.exit(1)
}

await payload.update({ collection: 'users', id: user.id, data: { roles: ['owner'] } })
console.log(`${email} is now the owner.`)
process.exit(0)
