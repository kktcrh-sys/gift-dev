/**
 * Creates the first account, once. It becomes the owner (full access, including users).
 *
 *   ADMIN_EMAIL=you@example.com npm run create-admin
 *
 * Prints a generated password a single time and stores it nowhere.
 * Refuses to run if any user already exists, so it can never overwrite one.
 */
import { randomBytes } from 'node:crypto'

import config from '@payload-config'
import { getPayload } from 'payload'

const email = process.env.ADMIN_EMAIL
if (!email) {
  console.error('Set ADMIN_EMAIL, e.g. ADMIN_EMAIL=you@example.com npm run create-admin')
  process.exit(1)
}

const payload = await getPayload({ config })

const { totalDocs } = await payload.count({ collection: 'users' })
if (totalDocs > 0) {
  console.error(
    `Refusing to run: ${totalDocs} user(s) already exist. Add users in the admin panel.`,
  )
  process.exit(1)
}

// 20 characters from a URL-safe alphabet, ~120 bits of entropy
const password = randomBytes(15).toString('base64url')

await payload.create({
  collection: 'users',
  data: { email, password, name: 'Owner', roles: ['owner'] },
})

console.log(`\nOwner created.\n  Email:    ${email}\n  Password: ${password}\n`)
console.log('Sign in at /admin, then change the password under Account.\n')
process.exit(0)
