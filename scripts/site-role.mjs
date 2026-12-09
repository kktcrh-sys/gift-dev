/**
 * Keeps the public shop's two database logins limited. Run on every admin production deploy.
 *
 *   npm run site-role
 *   SITE_DB_PASSWORD=...    npm run site-role     also create / reset gift_site
 *   ENQUIRY_DB_PASSWORD=... npm run site-role     also create / reset gift_enquiry
 *
 * gift_site    reads public content. Every table EXCEPT staff accounts (users*), enquiries* and
 *              Payload's internal tables. Writes nothing.
 * gift_enquiry only ADDS enquiries (the public form). It cannot read any enquiry: only the
 *              id, the sender's anonymous fingerprint and the time (for rate limiting).
 *
 * Uses the owner's direct connection. Safe to run repeatedly; new tables are picked up.
 */
import pg from 'pg'

const READER = 'gift_site'
const WRITER = 'gift_enquiry'
const DENIED = [
  /^users($|_)/,
  /^enquiries($|_)/,
  /^payload_mcp_api_keys/,
  /^payload_(preferences|locked_documents|jobs|kv|migrations)/,
]

const raw = process.env.DATABASE_URL_UNPOOLED
if (!raw) {
  console.error('DATABASE_URL_UNPOOLED is not set.')
  process.exit(1)
}

const client = new pg.Client({
  connectionString: raw.replace('sslmode=require', 'sslmode=verify-full'),
})
await client.connect()

const q = (name) => `"${name.replace(/"/g, '""')}"`

/** Create the login if a password is given; otherwise skip a login that does not exist yet. */
async function ensureRole(role, password) {
  const exists =
    (await client.query('select 1 from pg_roles where rolname = $1', [role])).rowCount > 0
  if (password) {
    const verb = exists
      ? 'ALTER ROLE %I WITH LOGIN PASSWORD %L'
      : 'CREATE ROLE %I LOGIN PASSWORD %L'
    const { rows } = await client.query('select format($1, $2::text, $3::text) as sql', [
      verb,
      role,
      password,
    ])
    await client.query(rows[0].sql)
    console.log(`${exists ? 'Reset the password of' : 'Created'} the ${role} login.`)
    return true
  }
  if (!exists)
    console.log(`The ${role} login does not exist yet. Run once with its password set. Skipping.`)
  return exists
}

try {
  const { rows: tables } = await client.query(
    `select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'`,
  )

  if (await ensureRole(READER, process.env.SITE_DB_PASSWORD)) {
    await client.query(`GRANT USAGE ON SCHEMA public TO ${q(READER)}`)
    await client.query(`REVOKE CREATE ON SCHEMA public FROM ${q(READER)}`)
    let allowed = 0
    let denied = 0
    for (const { table_name: name } of tables) {
      await client.query(`REVOKE ALL ON TABLE public.${q(name)} FROM ${q(READER)}`)
      if (DENIED.some((pattern) => pattern.test(name))) denied++
      else {
        await client.query(`GRANT SELECT ON TABLE public.${q(name)} TO ${q(READER)}`)
        allowed++
      }
    }
    console.log(`${READER}: read access to ${allowed} tables, none to ${denied} private tables.`)
  }

  if (await ensureRole(WRITER, process.env.ENQUIRY_DB_PASSWORD)) {
    await client.query(`GRANT USAGE ON SCHEMA public TO ${q(WRITER)}`)
    await client.query(`REVOKE CREATE ON SCHEMA public FROM ${q(WRITER)}`)
    for (const { table_name: name } of tables) {
      await client.query(`REVOKE ALL ON TABLE public.${q(name)} FROM ${q(WRITER)}`)
    }
    await client.query(
      `GRANT INSERT ON TABLE public.enquiries, public.enquiries_items TO ${q(WRITER)}`,
    )
    // Just enough to add a row (RETURNING id) and to rate-limit: no names, phones, emails or messages
    await client.query(
      `GRANT SELECT (id, ip_hash, created_at) ON TABLE public.enquiries TO ${q(WRITER)}`,
    )
    await client.query(`GRANT USAGE ON SEQUENCE public.enquiries_id_seq TO ${q(WRITER)}`)
    console.log(`${WRITER}: can add enquiries, cannot read any enquiry details.`)
  }
} finally {
  await client.end()
}
