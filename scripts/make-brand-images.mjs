// Builds the favicon and app icons (cream "TH" monogram on coral) from the brand colours.
// Run: node scripts/make-brand-images.mjs. Replace them with the client's real logo when it arrives.
// The link-preview image (public/og-image.jpg) is a screenshot of the home page: scripts/og-screenshot.mjs
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const BRAND = 'TISHYA HOUSE'
const MONOGRAM = 'TH'

const coral = '#c8452c'
const marigold = '#f2a93b'
const cream = '#fff6e8'
// System serif close to the site's Fraunces; SVG renderers can't load web fonts
const serif = "Fraunces, Georgia, 'Times New Roman', serif"

const iconSvg = (size) => {
  const inset = size * 0.07
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.18}" fill="${coral}"/>
  ${size >= 64 ? `<rect x="${inset}" y="${inset}" width="${size - inset * 2}" height="${size - inset * 2}" rx="${size * 0.12}" fill="none" stroke="${marigold}" stroke-width="${size * 0.015}"/>` : ''}
  <text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-family="${serif}" font-size="${size * 0.5}" fill="${cream}" letter-spacing="${size * -0.01}">${MONOGRAM}</text>
</svg>`
}

// ICO with PNG images inside (supported by every current browser)
const ico = (pngs) => {
  const header = Buffer.alloc(6 + pngs.length * 16)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngs.length, 4)
  let offset = header.length
  pngs.forEach(({ size, data }, i) => {
    const at = 6 + i * 16
    header.writeUInt8(size >= 256 ? 0 : size, at)
    header.writeUInt8(size >= 256 ? 0 : size, at + 1)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(data.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...pngs.map((p) => p.data)])
}

const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer()

const icons = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(iconSvg(size)) })),
)
await writeFile('public/favicon.ico', ico(icons))
// Wraps the rendered PNG so the icon looks the same whatever fonts the visitor has
const svgIcon = (await png(iconSvg(128))).toString('base64')
await writeFile(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><image width="128" height="128" href="data:image/png;base64,${svgIcon}"/></svg>`,
)
await writeFile('public/apple-touch-icon.png', await png(iconSvg(180)))
await writeFile('public/icon-512.png', await png(iconSvg(512)))

console.log(
  `${BRAND}: favicon.ico, favicon.svg, apple-touch-icon.png, icon-512.png written to public/`,
)
