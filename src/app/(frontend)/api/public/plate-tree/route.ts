import { NextResponse } from 'next/server'
import { getPlateTreeLive, publishedPageWindow } from '@/lib/plate-tree.server'

// Stripe's SDK needs the Node runtime.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Live totals for a page's Christmas plate tree, polled by the tree so it grows
// while people watch.
//
//   GET /api/public/plate-tree?page=<slug>
//
// The campaign window comes from the PUBLISHED page's plate tree block, never
// from the caller, so this can't be used to query Stripe for arbitrary ranges.
// Only aggregate totals are returned — no donor details.
const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('page') ?? ''
  if (!SLUG.test(slug) || slug.length > 120) {
    return NextResponse.json({ error: 'Unknown page.' }, { status: 400 })
  }

  const win = await publishedPageWindow(slug).catch(() => null)
  if (!win) {
    return NextResponse.json({ error: 'No plate tree on that page.' }, { status: 404 })
  }

  const live = await getPlateTreeLive(win)
  return NextResponse.json(
    { live },
    // Short, shared caching on top of the in-process memo.
    { headers: { 'Cache-Control': 'public, max-age=15, stale-while-revalidate=30' } },
  )
}
