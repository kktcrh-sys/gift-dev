import type { EnquiryInput } from './schema'

export type EmailProduct = { id: number; name: string; sku: string }

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  )

/** Subjects must be a single line. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').slice(0, 120)

const emailConfigured = () =>
  Boolean(
    process.env.RESEND_API_KEY && process.env.SALES_INBOX_EMAIL && process.env.ENQUIRY_FROM_EMAIL,
  )

/**
 * Emails the sales inbox through Resend. Does nothing until RESEND_API_KEY, SALES_INBOX_EMAIL
 * and ENQUIRY_FROM_EMAIL are set. The enquiry is already saved, so a failure here only logs.
 */
export async function sendEnquiryEmail(args: {
  id: number
  enquiry: EnquiryInput
  products: EmailProduct[]
  sourcePage: string
}) {
  if (!emailConfigured()) return
  const { id, enquiry, products, sourcePage } = args
  const byId = new Map(products.map((product) => [product.id, product]))
  const adminUrl = process.env.ADMIN_URL
    ? `${process.env.ADMIN_URL.replace(/\/$/, '')}/admin/collections/enquiries/${id}`
    : null

  const rows = enquiry.items.map((item) => {
    const product = byId.get(item.productId)
    return {
      name: product?.name ?? `Product ${item.productId}`,
      sku: product?.sku ?? '',
      quantity: item.quantity,
    }
  })

  const details: [string, string | undefined][] = [
    ['Name', enquiry.name],
    ['Phone', enquiry.phone],
    ['Email', enquiry.email || undefined],
    ['Company', enquiry.company || undefined],
    ['Budget', enquiry.budget || undefined],
    ['Needed by', enquiry.dateNeeded || undefined],
    ['Sent from', sourcePage],
  ]
  const shown = details.filter((row): row is [string, string] => Boolean(row[1]))

  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#222">
<h2 style="margin:0 0 12px">New enquiry from ${escapeHtml(enquiry.name)}</h2>
<table style="border-collapse:collapse;width:100%;margin-bottom:16px">${shown
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#666;white-space:nowrap">${label}</td><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`,
    )
    .join('')}</table>
${
  rows.length
    ? `<h3 style="margin:0 0 8px">Gifts</h3><table style="border-collapse:collapse;width:100%;margin-bottom:16px">${rows
        .map(
          (row) =>
            `<tr><td style="padding:4px 12px 4px 0;border-bottom:1px solid #eee">${escapeHtml(row.name)}${row.sku ? ` <span style="color:#888">(${escapeHtml(row.sku)})</span>` : ''}</td><td style="padding:4px 0;border-bottom:1px solid #eee;text-align:right">× ${row.quantity}</td></tr>`,
        )
        .join('')}</table>`
    : ''
}
${enquiry.message ? `<h3 style="margin:0 0 8px">Message</h3><p style="white-space:pre-wrap;margin:0 0 16px">${escapeHtml(enquiry.message)}</p>` : ''}
${adminUrl ? `<p><a href="${escapeHtml(adminUrl)}">Open this enquiry in the admin</a></p>` : ''}</div>`

  const text = [
    `New enquiry from ${enquiry.name}`,
    ...shown.map(([label, value]) => `${label}: ${value}`),
    ...(rows.length
      ? [
          '',
          'Gifts:',
          ...rows.map((row) => `- ${row.name}${row.sku ? ` (${row.sku})` : ''} x ${row.quantity}`),
        ]
      : []),
    ...(enquiry.message ? ['', 'Message:', enquiry.message] : []),
    ...(adminUrl ? ['', `Open in admin: ${adminUrl}`] : []),
  ].join('\n')

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.ENQUIRY_FROM_EMAIL,
        to: [process.env.SALES_INBOX_EMAIL],
        reply_to: enquiry.email || undefined,
        subject: oneLine(
          `New enquiry: ${enquiry.name}${rows.length ? ` (${rows.length} gift${rows.length === 1 ? '' : 's'})` : ''}`,
        ),
        html,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) console.warn(`Enquiry email was not accepted by Resend (${response.status})`)
  } catch (error) {
    console.warn('Enquiry email failed:', error instanceof Error ? error.message : error)
  }
}
