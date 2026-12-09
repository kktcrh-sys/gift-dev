/**
 * Cloudflare Turnstile check (the "are you human" box).
 * Active as soon as TURNSTILE_SECRET_KEY is set; until then the form relies on the hidden
 * trap field and the per-visitor limit alone. Fails closed if Cloudflare cannot be reached.
 */
export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SECRET_KEY)

export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip && ip !== 'unknown') body.set('remoteip', ip)
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5000),
    })
    const result = (await response.json()) as { success?: boolean }
    return result.success === true
  } catch {
    return false
  }
}
