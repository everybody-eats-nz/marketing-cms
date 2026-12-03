import Link from 'next/link'
import {
  CHRISTMAS_SLUG,
  getChristmasCampaign,
  isDuringCampaign,
} from '@/lib/christmas-campaign.server'
import { PlateGlyph } from './plate-art'
import './festive.css'

// The home page's way into the Christmas appeal. Shows only while the campaign
// dates on the published Christmas page are current, so it retires itself.
export async function ChristmasBanner() {
  const campaign = await getChristmasCampaign().catch((err) => {
    console.error('[christmas-banner] could not read the campaign', err)
    return null
  })
  if (!campaign || !isDuringCampaign(campaign)) return null

  return (
    <aside
      aria-label="Christmas appeal"
      className="festive bg-festive-cranberry text-festive-alabaster"
    >
      <div className="container-wide flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div className="flex items-center gap-4">
          <PlateGlyph pattern={2} className="h-12 w-12 shrink-0" />
          <p className="leading-snug">
            <span className="display block text-2xl font-medium">
              Help grow our Christmas tree
            </span>
            <span className="mt-1 block text-sm text-festive-alabaster/90 sm:text-base">
              A tree made of dinner plates, built by your donations.
            </span>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            href={`/${CHRISTMAS_SLUG}#${campaign.giveAnchor}`}
            className="btn bg-festive-alabaster px-7 py-3 text-festive-cranberry-deep hover:bg-white active:translate-y-px"
          >
            Donate
          </Link>
          <Link
            href={`/${CHRISTMAS_SLUG}`}
            className="py-3 text-sm font-medium underline underline-offset-4 hover:no-underline"
          >
            See the tree
          </Link>
        </div>
      </div>
    </aside>
  )
}
