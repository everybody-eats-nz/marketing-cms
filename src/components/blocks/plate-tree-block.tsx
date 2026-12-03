import { PlateTree } from '@/components/christmas/plate-tree'
import { PlateGlyph } from '@/components/christmas/plate-art'
import { CHRISTMAS_DEFAULTS } from '@/blocks/ChristmasCampaign'
import { DEFAULT_TREE_SIZE, formatNzd, type PlateTreeLive } from '@/lib/plate-tree'
import { renderRichText } from './render-text'
import '@/components/christmas/festive.css'

// The Christmas appeal hero: the live plate tree is the whole point, so it gets
// the room. Copy and the two giving buttons sit beside it on desktop; on a
// phone (where most people arrive from the TV segment) the order is heading →
// tree → how a plate is earned → buttons, so the tree is seen before anything
// is asked for, and the buttons follow the rules that explain them.

const D = CHRISTMAS_DEFAULTS.plateTree

export type PlateTreeExtra = {
  pageSlug?: string
  live: PlateTreeLive | null
}

type Props = {
  block: {
    heading?: string
    intro?: string
    monthlyRule?: string
    oneOffRule?: string
    ruleResult?: string
    primaryCtaLabel?: string
    primaryCtaUrl?: string
    secondaryCtaLabel?: string
    secondaryCtaUrl?: string
    raisedLabel?: string
    campaign?: {
      endsAt?: string | null
      goal?: string | null
      plateValue?: number | null
      minMonthly?: number | null
      countMonthly?: boolean | null
      offlineAmount?: number | null
    } | null
  }
  plateTree?: PlateTreeExtra
}

export function PlateTreeBlock({ block, plateTree }: Props) {
  const c = block.campaign ?? {}
  const goal = Number(c.goal) || DEFAULT_TREE_SIZE
  const plateValue = c.plateValue && c.plateValue > 0 ? c.plateValue : 100
  const minMonthly = c.minMonthly ?? 10
  const countMonthly = c.countMonthly !== false

  const rules = [
    countMonthly && {
      text: (block.monthlyRule || D.monthlyRule).replace('{amount}', formatNzd(minMonthly)),
      pattern: 1,
    },
    {
      text: (block.oneOffRule || D.oneOffRule).replace('{amount}', formatNzd(plateValue)),
      pattern: 2,
    },
  ].filter(Boolean) as { text: string; pattern: number }[]

  const primaryLabel = block.primaryCtaLabel || D.primaryCtaLabel
  const primaryUrl = block.primaryCtaUrl || D.primaryCtaUrl
  const secondaryLabel = block.secondaryCtaLabel || D.secondaryCtaLabel
  const secondaryUrl = block.secondaryCtaUrl || D.secondaryCtaUrl

  return (
    <section className="festive relative overflow-hidden grain bg-festive-pine text-festive-alabaster">
      {/* Warm glow behind the star, the panel's only light source. */}
      <div
        className="pointer-events-none absolute right-[8%] top-0 h-[28rem] w-[28rem] -translate-y-1/3 rounded-full bg-festive-alabaster/[0.07] blur-3xl"
        aria-hidden
      />
      <div className="container-wide relative grid gap-x-12 gap-y-10 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_auto_auto_1fr] lg:gap-y-8">
        <h1 className="display order-1 text-[2.75rem] font-light leading-[0.98] sm:text-6xl lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:text-7xl">
          {renderRichText(block.heading || D.heading)}
        </h1>

        <div className="order-2 lg:col-span-6 lg:col-start-7 lg:row-span-6 lg:row-start-1 lg:self-center">
          <PlateTree
            live={plateTree?.live ?? null}
            pageSlug={plateTree?.pageSlug}
            endsAt={c.endsAt}
            rules={{ goal, plateValue, countMonthly, offlineAmount: c.offlineAmount ?? 0 }}
            labels={{
              raisedLabel: block.raisedLabel || D.raisedLabel,
            }}
          />
        </div>

        {(block.intro ?? D.intro) && (
          <p className="order-5 max-w-xl text-lg leading-relaxed text-festive-alabaster/85 lg:order-none lg:col-span-6 lg:col-start-1 lg:row-start-3">
            {block.intro ?? D.intro}
          </p>
        )}

        <ul className="order-3 grid gap-4 border-t border-festive-alabaster/15 pt-6 sm:grid-cols-2 lg:order-none lg:col-span-6 lg:col-start-1 lg:row-start-4">
          {rules.map((rule) => (
            <li key={rule.text} className="flex items-start gap-3">
              <PlateGlyph pattern={rule.pattern} className="mt-0.5 h-8 w-8 shrink-0" />
              <span className="text-base leading-snug [text-wrap:balance]">
                <span className="block font-medium text-festive-alabaster">{rule.text}</span>
                <span className="block text-festive-alabaster/70">{block.ruleResult || D.ruleResult}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="order-4 flex flex-col gap-3 sm:flex-row lg:order-none lg:col-span-6 lg:col-start-1 lg:row-start-5">
          {primaryLabel && primaryUrl && (
            <a
              href={primaryUrl}
              className="btn bg-festive-cranberry px-8 py-4 text-base text-festive-alabaster hover:-translate-y-0.5 hover:bg-festive-cranberry-deep hover:shadow-lg active:translate-y-0"
            >
              {primaryLabel}
            </a>
          )}
          {secondaryLabel && secondaryUrl && (
            <a
              href={secondaryUrl}
              className="btn border border-festive-alabaster/35 px-8 py-4 text-base text-festive-alabaster hover:border-festive-alabaster hover:bg-festive-alabaster hover:text-festive-pine"
            >
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
