import { draftMode } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import { cafeClosure } from '@/lib/cafe-closures'
import { fetchLiveImpactStats } from '@/lib/impact-stats'
import { fetchImpactStory, MOCK_IMPACT_STORY } from '@/lib/impact-story'
import { getPayCopy } from '@/lib/pay-copy.server'
import { getPlateTreeLive, windowFromLayout } from '@/lib/plate-tree.server'
import { RenderBlocks } from './render-blocks'
import { PageLivePreview } from './page-live-preview'

export async function fetchPageDoc(slug: string) {
  const payload = await getPayloadClient()
  const { isEnabled } = await draftMode()
  const { docs } = await payload.find({
    collection: 'pages',
    // Outside preview, only published pages are public: a page that has never
    // been published (or was unpublished) 404s instead of leaking its draft.
    // Draft mode (enabled by /api/preview for signed-in editors only) reads the
    // latest version, so preview and live preview still show drafts.
    where: isEnabled
      ? { slug: { equals: slug } }
      : { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 2,
    draft: isEnabled,
    overrideAccess: isEnabled,
  })
  return { page: docs[0] || null, isDraft: isEnabled }
}

/** Render a page document via the blocks pipeline. Wraps in PageLivePreview when in draft mode. */
export async function PageBody({ page, isDraft }: { page: any; isDraft: boolean }) {
  const layout: any[] = Array.isArray(page.layout) ? page.layout : []
  const types = new Set(layout.map((b) => b.blockType))
  // In draft/preview mode we fetch all extras so newly-added blocks render immediately.
  // The impact "Where we serve" section also needs the CMS locations, to tell
  // permanent restaurants apart from pop-ups (by the showInMainGrids flag).
  const needLocations =
    isDraft ||
    types.has('locationsGrid') ||
    types.has('locationsMagazine') ||
    types.has('impactLanding')
  const needEvents = isDraft || types.has('eventsList')
  const needJournal = isDraft || types.has('journalList')
  const needTeam = isDraft || types.has('teamGrid')
  const needFaqs = isDraft || types.has('faqsAccordion')
  const needPartners = isDraft || types.has('partnersGrid')
  // The cafe heroes carry that cafe's closure notices (Site Settings → Closures).
  const needCafeClosures = isDraft || types.has('toastHero') || types.has('hopperHero')
  const needSettings =
    isDraft || types.has('stats') || types.has('donateHero') || needCafeClosures
  const needPayCopy = isDraft || types.has('donateHero') || types.has('campaignGive')
  // The Christmas plate tree reads its live totals from Stripe (memoised).
  const plateTreeWindow = windowFromLayout(layout)
  const needImpactStory = isDraft || types.has('impactLanding')

  // Outside preview, the collection extras run as an anonymous reader
  // (`overrideAccess: isDraft`) so populated relations (an event's location, a
  // journal post's author) obey the published-only read access too, not just
  // the top-level `_status` filter. In preview they read everything.
  const payload = await getPayloadClient()
  const [settings, payCopy, liveStats, impactStory, locations, events, journal, team, faqs, partners, plateTreeLive] =
    await Promise.all([
    needSettings
      ? payload.findGlobal({ slug: 'site-settings' }).catch(() => null)
      : Promise.resolve(null),
    needPayCopy ? getPayCopy() : Promise.resolve(null),
    isDraft || types.has('stats') ? fetchLiveImpactStats() : Promise.resolve(null),
    needImpactStory
      ? fetchImpactStory().then((s) => s ?? MOCK_IMPACT_STORY)
      : Promise.resolve(null),
    needLocations
      ? payload.find({
          collection: 'locations',
          limit: 20,
          sort: 'name',
          depth: 1,
          overrideAccess: isDraft,
          // Only venues flagged "Show in restaurant grids" (our permanent
          // restaurants), so pop-ups / one-off sites stay out of the list.
          // Outside preview we also hide unpublished docs so grids don't link to
          // pages that 404 (dine-with-us/[slug]/page.tsx only serves published docs).
          where: {
            showInMainGrids: { equals: true },
            ...(isDraft ? {} : { _status: { equals: 'published' } }),
          },
        })
      : Promise.resolve({ docs: [] as any[] }),
    needEvents
      ? (async () => {
          const nowIso = new Date().toISOString()
          // Outside preview, hide unpublished events so the list doesn't link to
          // pages that 404 (events/[slug]/page.tsx only serves published docs).
          // Lead with upcoming events (soonest first) and fill the remaining
          // slots with the most recent past events. A single -date sort can't
          // express this split around "now", so we run one query per side.
          const [upcoming, past] = await Promise.all([
            payload.find({
              collection: 'events',
              limit: 8,
              sort: 'date',
              depth: 1,
              overrideAccess: isDraft,
              where: {
                date: { greater_than_equal: nowIso },
                ...(isDraft ? {} : { _status: { equals: 'published' } }),
              },
            }),
            payload.find({
              collection: 'events',
              limit: 8,
              sort: '-date',
              depth: 1,
              overrideAccess: isDraft,
              where: {
                date: { less_than: nowIso },
                ...(isDraft ? {} : { _status: { equals: 'published' } }),
              },
            }),
          ])
          return { docs: [...upcoming.docs, ...past.docs] }
        })()
      : Promise.resolve({ docs: [] as any[] }),
    needJournal
      ? payload.find({
          collection: 'journal-posts',
          limit: 6,
          sort: '-createdAt',
          depth: 1,
          overrideAccess: isDraft,
          // Outside preview, hide unpublished posts so lists don't link to pages
          // that 404 (journal/[slug]/page.tsx only serves published docs).
          ...(isDraft ? {} : { where: { _status: { equals: 'published' } } }),
        })
      : Promise.resolve({ docs: [] as any[] }),
    needTeam
      ? payload.find({
          collection: 'team-members',
          limit: 200,
          sort: 'displayOrder',
          depth: 1,
          overrideAccess: isDraft,
          // Outside preview, hide unpublished team members so the grid only
          // shows people who've been published.
          ...(isDraft ? {} : { where: { _status: { equals: 'published' } } }),
        })
      : Promise.resolve({ docs: [] as any[] }),
    needFaqs
      ? payload.find({ collection: 'faqs', limit: 100, sort: 'displayOrder' })
      : Promise.resolve({ docs: [] as any[] }),
    needPartners
      ? payload.find({ collection: 'partners', limit: 300, sort: 'displayOrder', depth: 1 })
      : Promise.resolve({ docs: [] as any[] }),
    plateTreeWindow ? getPlateTreeLive(plateTreeWindow) : Promise.resolve(null),
  ])

  const extras = {
    globalStats: (settings as any)?.stats || [],
    liveStats,
    impactStory,
    locations: locations.docs as any[],
    events: events.docs as any[],
    journal: journal.docs as any[],
    team: team.docs as any[],
    faqs: faqs.docs as any[],
    partners: partners.docs as any[],
    defaultDonateUrl: (settings as any)?.donateUrl,
    charityNumber: (settings as any)?.charityNumber,
    donateFormCopy: payCopy?.form,
    plateTree: { pageSlug: page.slug as string | undefined, live: plateTreeLive },
    cafeClosures: needCafeClosures
      ? { toast: cafeClosure(settings, 'toast'), hopper: cafeClosure(settings, 'hopper') }
      : undefined,
  }

  const serverURL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  if (isDraft) {
    return <PageLivePreview initial={page} serverURL={serverURL} {...extras} />
  }

  return <RenderBlocks blocks={layout} {...extras} fallbackHeroHeading={page.title} />
}
