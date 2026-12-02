import { DonateForm } from '@/app/(frontend)/dine-with-us/pay/donate-form'
import { CHRISTMAS_DEFAULTS } from '@/blocks/ChristmasCampaign'
import type { FormCopy } from '@/lib/pay-copy'
import { formatNzd } from '@/lib/plate-tree'
import { renderRichText } from './render-text'

// Where people actually give on the Christmas appeal page. Monthly first (it's
// the ask from the TV segment, and each one is a plate that keeps giving):
// every amount is a whole-row link to its Stripe Payment Link. Beside it, the
// on-site one-off form, tagged with the campaign so Stripe reports can pick
// these gifts out, and set up to send the donor back to the tree afterwards.

const D = CHRISTMAS_DEFAULTS.campaignGive
const RETURN_LABEL = 'See your plate on the tree'
const MONTHLY_CTA = 'Give monthly'

type Gift = { amount: number; blurb?: string | null; url: string }
type Amount = { amount: number; label: string }

type Props = {
  block: {
    anchor?: string
    heading?: string
    body?: string
    monthlyHeading?: string
    monthlyBody?: string
    periodLabel?: string
    gifts?: Gift[]
    onceHeading?: string
    onceBody?: string
    amounts?: Amount[]
    footnote?: string
  }
  formCopy?: FormCopy
  /** From the page's plate tree: Stripe tag + where "back to the tree" goes. */
  campaignTag?: string
  pageSlug?: string
}

export function CampaignGiveBlock({ block, formCopy, campaignTag, pageSlug }: Props) {
  const anchor = (block.anchor || D.anchor).replace(/[^a-z0-9-]/gi, '') || undefined
  const gifts = (block.gifts?.length ? block.gifts : D.gifts).filter((g) => g.url && g.amount)
  const amounts = block.amounts?.length ? block.amounts : D.amounts
  const period = block.periodLabel || D.periodLabel

  return (
    <section
      id={anchor}
      className="scroll-mt-24 bg-cream-100 py-20 dark:bg-surface-2 sm:py-28"
    >
      <div className="container-wide">
        <div className="max-w-2xl">
          <h2 className="display text-4xl font-light sm:text-6xl">
            {renderRichText(block.heading || D.heading)}
          </h2>
          {(block.body ?? D.body) && (
            <p className="mt-6 text-lg leading-relaxed text-content/85">{block.body ?? D.body}</p>
          )}
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h3 className="display text-3xl font-light">{block.monthlyHeading || D.monthlyHeading}</h3>
            {(block.monthlyBody ?? D.monthlyBody) && (
              <p className="mt-3 max-w-xl text-base leading-relaxed text-content/80">
                {block.monthlyBody ?? D.monthlyBody}
              </p>
            )}
            <ul className="mt-8 border-t border-line/15">
              {gifts.map((gift, i) => (
                <li key={i} className="border-b border-line/15">
                  <a
                    href={gift.url}
                    className="group -mx-4 grid grid-cols-[auto_1fr_auto] items-center gap-x-5 rounded-2xl px-4 py-5 transition-colors duration-150 hover:bg-surface focus-visible:bg-surface sm:gap-x-8"
                  >
                    <span className="min-w-[6.5rem]">
                      <span className="display block text-3xl font-medium leading-none tabular-nums sm:text-4xl">
                        {formatNzd(gift.amount)}
                      </span>
                      <span className="mt-1 block text-sm text-muted">{period}</span>
                    </span>
                    <span className="text-sm leading-snug text-content/80 sm:text-base">
                      {gift.blurb}
                    </span>
                    <span className="flex items-center gap-2 text-sm font-medium text-forest-500 dark:text-forest-200">
                      {/* On a phone the row itself is the button; a chevron
                          says so without repeating the label six times. */}
                      <span className="hidden underline-offset-4 group-hover:underline sm:inline">
                        {MONTHLY_CTA}
                      </span>
                      <svg
                        viewBox="0 0 16 16"
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 sm:hidden"
                        aria-hidden
                        focusable="false"
                      >
                        <path
                          d="M6 3.5 10.5 8 6 12.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[2rem] bg-surface p-8 shadow-xl dark:bg-surface-3 dark:ring-1 dark:ring-line/15 sm:p-10 lg:sticky lg:top-28">
              <h3 className="display text-3xl font-light">{block.onceHeading || D.onceHeading}</h3>
              {(block.onceBody ?? D.onceBody) && (
                <p className="mb-7 mt-3 text-base leading-relaxed text-content/80">
                  {block.onceBody ?? D.onceBody}
                </p>
              )}
              <DonateForm
                source="donation"
                presets={amounts}
                copy={formCopy}
                campaign={campaignTag || undefined}
                returnTo={
                  pageSlug
                    ? // The `home` page is served at `/`, not `/home`.
                      { path: pageSlug === 'home' ? '/' : `/${pageSlug}`, label: RETURN_LABEL }
                    : undefined
                }
              />
            </div>
          </div>
        </div>

        {(block.footnote ?? D.footnote) && (
          <p className="mt-14 max-w-2xl text-sm leading-relaxed text-muted">
            {block.footnote ?? D.footnote}
          </p>
        )}
      </div>
    </section>
  )
}
