# Gift: catalogue and enquiry website

A catalogue-only gifting site (prices in ₹ incl. GST). Visitors browse gifts, build an **enquiry list** and send one enquiry, or ask on WhatsApp or by phone. There is no cart, checkout or customer account. Staff manage everything in the admin and work enquiries there.

Payload CMS 3 + Next.js (App Router) + Postgres (Neon) + Vercel Blob. One codebase, deployed twice: the public **shop** (`APP_MODE=site`) and the private **admin** (`APP_MODE=admin`).

## Run it locally
1. Node 24, then `npm install`.
2. Copy the variables from `.env.example` into `.env` (`npx neon@latest env pull` fills the database ones). Local work uses the **live** Neon database, so be careful with test data.
3. `npm run dev`, then open http://localhost:3000 and http://localhost:3000/admin.
4. First account on an empty database: `ADMIN_EMAIL=you@example.com npm run create-admin`.

## Staff and roles
Only the **owner** creates accounts (admin → Users). Passwords need 12+ characters. Five wrong logins lock an account for 15 minutes.

| | owner | admin | editor | sales |
|---|---|---|---|---|
| Users, roles | yes | no | no | no |
| Site settings, redirects | yes | yes | no | no |
| Products, categories, collections, tags, banners, pages, media, navigation | yes | yes | yes | read only |
| Enquiries: create, read, update | yes | yes | yes | yes |
| Enquiries: delete | yes | no | no | no |

## Adding products
- **In the admin:** Products → Create. Organise (categories, occasion, recipient, budget, collections) comes first. Save as draft, then Publish.
- **From a CSV:** `npm run import -- products.csv` checks the file and writes nothing. Add `apply` to save drafts, `publish` to publish rows marked `published`, `create-missing` to create unknown categories and tags. Columns are listed at the top of `scripts/import-products.ts`. Upload photos in the admin first and refer to them by file name.
- **From Claude chat:** the admin has an MCP connector at `/api/mcp`. In the admin open MCP → API keys (owner only), create a key tied to a dedicated user with the Editor role, and add it as a connector in Claude chat. It can look things up, create/edit categories, tags and collections (live at once) and create/update products by SKU **as drafts only**. A person publishes in the admin.

## Enquiries
Visitors send an enquiry from `/enquiry`. It lands in admin → Enquiries (New, Contacted, Quoted, Won, Lost) and is emailed to the sales inbox once Resend is configured. The dashboard shows how many are new.

## Settings that are meant to be changed
WhatsApp number, phone, email, GST label: admin → Site settings. Header and footer links: Navigation. Default price mode: `src/lib/config.ts`.

## Environment variables
See `.env.example`. The important ones: `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (migrations), `PAYLOAD_SECRET`, `APP_MODE`, `NEXT_PUBLIC_SERVER_URL` (this app's own address), `BLOB_READ_WRITE_TOKEN`, `REVALIDATE_SECRET` + `SITE_REVALIDATE_URL` (admin refreshes the shop), `RESEND_API_KEY` + `SALES_INBOX_EMAIL` + `ENQUIRY_FROM_EMAIL` (emails), `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` (spam check), `NEXT_PUBLIC_GA_ENABLED` + `NEXT_PUBLIC_GA_MEASUREMENT_ID` (analytics: events `add_to_enquiry`, `generate_lead`, `contact_whatsapp`, `contact_call`).

## Database changes
The schema is owned by Payload and never auto-pushed. Change a collection, then `npm run migrate:create -- <name>`, commit the file in `src/migrations/`, and `npm run migrate`. Every admin build (any Vercel environment, unless `APP_MODE=site`) runs migrations and refreshes the shop's read-only database permissions (`npm run site-role`) by itself. Sample content: `npm run seed` and `npm run seed:clean`.

## Deploy
From the repo root: link the right project (`npx vercel link --yes --project gift` for the shop, `gift-admin` for the admin), check `.vercel/project.json`, then `npx vercel deploy --prod -y`. Always deploy the admin first when a migration is included.

## Checks
`npx tsc --noEmit`, `npm run lint`, `npm run build` (not while `next dev` is running).

## Starter catalogue

On the first successful build, `scripts/curate.ts` adds starter categories, occasions, about 25 products (no photos, "Price on request") and three featured collections. It runs only once. Edit or delete anything in `/admin`; it will not come back. Products without photos show an illustrated placeholder until you add pictures.
