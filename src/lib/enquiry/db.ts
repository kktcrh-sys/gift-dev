import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'

let writerPool: pg.Pool | undefined
let readerPool: pg.Pool | undefined

const tls = (url: string) => url.replace('sslmode=require', 'sslmode=verify-full')

/**
 * Connection for saving enquiries. On the public shop this is the add-only `gift_enquiry`
 * login (ENQUIRY_DATABASE_URL), which cannot read any enquiry. Locally and in the admin
 * app it falls back to the normal database login.
 */
export function enquiryPool() {
  if (writerPool) return writerPool
  const url =
    process.env.ENQUIRY_DATABASE_URL ||
    (process.env.APP_MODE === 'site' ? undefined : process.env.DATABASE_URL)
  if (!url) throw new Error('ENQUIRY_DATABASE_URL is not set')
  writerPool = new pg.Pool({ connectionString: tls(url), max: 3 })
  attachDatabasePool(writerPool)
  return writerPool
}

/**
 * Connection for reading public content (DATABASE_URL: the read-only `gift_site` login on the
 * shop). Used to check which gifts are published without loading the whole CMS, which keeps
 * the form's first response fast.
 */
export function readPool() {
  if (readerPool) return readerPool
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  readerPool = new pg.Pool({ connectionString: tls(url), max: 2 })
  attachDatabasePool(readerPool)
  return readerPool
}
