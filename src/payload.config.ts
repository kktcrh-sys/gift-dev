import { postgresAdapter, type PostgresAdapter } from '@payloadcms/db-postgres'
import { attachDatabasePool } from '@vercel/functions'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Banners } from './collections/Banners'
import { Categories } from './collections/Categories'
import { CuratedCollections } from './collections/CuratedCollections'
import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Products } from './collections/Products'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { Navigation } from './globals/Navigation'
import { SiteSettings } from './globals/SiteSettings'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { BRAND_NAME } from './lib/config'

// Neon's URLs say sslmode=require; verify-full also checks the server certificate.
// Done here because `neon env pull` rewrites .env.
const withVerifiedTLS = (url = '') => url.replace('sslmode=require', 'sslmode=verify-full')

// This app's own address, plus the project's production domain when that is a different alias
const appOrigins = [
  ...new Set(
    [
      getServerSideURL(),
      process.env.VERCEL_PROJECT_PRODUCTION_URL &&
        `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
]

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    meta: {
      titleSuffix: ` — ${BRAND_NAME} admin`,
      icons: [{ rel: 'icon', type: 'image/x-icon', url: '/favicon.ico' }],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      beforeDashboard: ['@/components/admin/DashboardAlerts'],
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  // Neon: the app uses the pooled URL; the Payload CLI (migrations) sets
  // PAYLOAD_DB_DIRECT=true to use the direct URL, as PgBouncer can't run them.
  // Schema changes only go through committed migrations, never dev push.
  db: postgresAdapter({
    pool: {
      connectionString: withVerifiedTLS(
        process.env.PAYLOAD_DB_DIRECT === 'true'
          ? process.env.DATABASE_URL_UNPOOLED
          : process.env.DATABASE_URL,
      ),
    },
    push: false,
  }),
  onInit: async (payload) => {
    // Lets Vercel Fluid compute close idle pool clients before a function suspends.
    attachDatabasePool((payload.db as unknown as PostgresAdapter).pool)
  },
  collections: [
    Products,
    Categories,
    CuratedCollections,
    Tags,
    Banners,
    Pages,
    Enquiries,
    Media,
    Users,
  ],
  cors: appOrigins,
  // Only requests from this app's own address(es) may use the login cookie
  csrf: appOrigins,
  globals: [SiteSettings, Navigation],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
