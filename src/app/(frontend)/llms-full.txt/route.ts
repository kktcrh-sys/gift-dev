import { buildLlms } from '@/lib/llms'

// Rebuilt at most once an hour; edits in the admin refresh it sooner
export const revalidate = 3600

export async function GET() {
  return new Response(await buildLlms(true), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
