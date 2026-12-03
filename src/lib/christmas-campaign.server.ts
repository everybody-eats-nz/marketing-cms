import { getPayloadClient } from '@/lib/payload'
import { windowFromLayout, type PlateTreeWindow } from '@/lib/plate-tree.server'
import { CHRISTMAS_DEFAULTS } from '@/blocks/ChristmasCampaign'

// The Christmas appeal as configured on its published page: the one source for
// whether the campaign is on, used by the home page banner and the thank-you
// emails. Editors control it with the plate tree's start and end dates (or by
// unpublishing the page), so nothing needs switching off in January.

export const CHRISTMAS_SLUG = 'christmas'

export type ChristmasCampaign = {
  window: PlateTreeWindow
  /** Tag the on-site donate form puts on this appeal's one-off gifts. */
  tag: string
  /** Same-page anchor of the giving section. */
  giveAnchor: string
}

export async function getChristmasCampaign(): Promise<ChristmasCampaign | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: CHRISTMAS_SLUG }, _status: { equals: 'published' } },
    limit: 1,
    depth: 0,
    select: { layout: true },
  })
  const layout = docs[0]?.layout
  const window = windowFromLayout(layout)
  if (!window) return null

  const blocks = layout as any[]
  const tree = blocks.find((b) => b?.blockType === 'plateTree')
  const give = blocks.find((b) => b?.blockType === 'campaignGive')
  return {
    window,
    tag: tree?.campaign?.tag || '',
    giveAnchor:
      (give?.anchor || CHRISTMAS_DEFAULTS.campaignGive.anchor).replace(/[^a-z0-9-]/gi, ''),
  }
}

/** Whether a moment (ms since epoch) falls inside the campaign dates. */
export function isDuringCampaign({ window }: ChristmasCampaign, at = Date.now()): boolean {
  const start = Date.parse(window.startsAt)
  const end = window.endsAt ? Date.parse(window.endsAt) : Infinity
  return at >= start && at <= end
}
