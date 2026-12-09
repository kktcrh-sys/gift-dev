import { NextResponse, type NextRequest } from 'next/server'

/**
 * The same code runs as two deployments (see CLAUDE.md, "Two deployments"):
 *
 *   APP_MODE=site   the public shop: no admin panel, no Payload API, no preview routes
 *   APP_MODE=admin  the private admin app: everything, kept out of search engines
 *   (unset)         local development: everything
 *
 * In site mode the blocked paths answer 404, so the shop doesn't even reveal that an admin exists.
 */
const SITE_BLOCKED = ['/admin', '/api', '/next']

/**
 * In admin mode the public internet can reach this app, so the API is closed to anyone who is not
 * signed in. Only the sign-in routes and the Claude-chat connector (which checks its own key) stay open.
 * GraphQL is not used by the admin and is switched off; /internal/* is the shop's revalidate hook.
 */
const ADMIN_OPEN_API = [
  /^\/api\/users\/(login|logout|me|refresh-token|forgot-password|reset-password)$/,
  /^\/api\/mcp$/,
]
const hasCredentials = (request: NextRequest) =>
  Boolean(request.cookies.get('payload-token')?.value || request.headers.get('authorization'))
const ADMIN_APP_PREFIXES = ['/admin', '/api', '/next', '/internal']
const notFound = () => new NextResponse('Not found', { status: 404 })

export function proxy(request: NextRequest) {
  const mode = process.env.APP_MODE
  const { pathname } = request.nextUrl

  if (mode === 'site') {
    const blocked = SITE_BLOCKED.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
    if (blocked) return new NextResponse('Not found', { status: 404 })
  }

  if (mode === 'admin') {
    // The admin address is for staff: shop pages send people to /admin. Draft-preview requests
    // (Live Preview inside the admin) carry Next's bypass cookie and still see the shop layouts.
    const isAppPath = ADMIN_APP_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
    if (!isAppPath && !request.cookies.get('__prerender_bypass')) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
    if (pathname.startsWith('/internal') || pathname.startsWith('/api/graphql')) return notFound()
    if (
      pathname.startsWith('/api') &&
      !hasCredentials(request) &&
      !ADMIN_OPEN_API.some((open) => open.test(pathname))
    ) {
      return notFound()
    }
  }

  const response = NextResponse.next()
  if (mode === 'admin') response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export const config = {
  // Skip static assets; everything else passes through the checks above
  matcher: ['/((?!_next/static|_next/image|favicon.ico|favicon.svg).*)'],
}
