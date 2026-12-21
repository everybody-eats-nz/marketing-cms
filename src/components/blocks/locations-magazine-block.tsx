import Link from 'next/link'
import { activeClosure } from '@/lib/closures'
import { PayloadImage } from '@/components/payload-image'

type Props = {
  locations: any[]
}

export function LocationsMagazineBlock({ locations }: Props) {
  if (!locations.length) return null
  return (
    <section className="container-wide pb-32 space-y-24">
      {locations.map((loc, i) => {
        const reverse = i % 2 === 1
        // Unscheduled closure covering tonight — swap the green "Open this
        // week" pill for a red "Closed tonight" one.
        const closedTonight = Boolean(activeClosure(loc.closures)?.isToday)
        return (
          <article
            key={loc.id}
            className={`grid lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
              reverse ? 'lg:[direction:rtl]' : ''
            }`}
          >
            <div className="lg:col-span-7 [direction:ltr]">
              <Link
                href={`/dine-with-us/${loc.slug}`}
                className="block group relative aspect-[4/3] overflow-hidden rounded-[2.5rem] bg-surface-3"
              >
                {loc.heroImage ? (
                  <PayloadImage
                    media={loc.heroImage}
                    size="hero"
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 bg-linear-to-br/srgb from-forest-300 to-forest-600" />
                )}
                {closedTonight ? (
                  <span className="absolute bottom-6 left-6 flex items-center gap-2 px-4 py-2 rounded-pill bg-clay-300 text-ink text-xs uppercase tracking-[0.15em] font-medium">
                    <span className="w-2 h-2 rounded-full bg-ink/60" />
                    Closed tonight
                  </span>
                ) : loc.openStatus ? (
                  <span className="absolute bottom-6 left-6 flex items-center gap-2 px-4 py-2 rounded-pill bg-surface/95 text-content text-xs uppercase tracking-[0.15em] font-medium">
                    <span className="w-2 h-2 rounded-full bg-forest-500 animate-pulse" />
                    {loc.openStatus === 'open' ? 'Open this week' : loc.openStatus}
                  </span>
                ) : null}
              </Link>
            </div>

            <div className="lg:col-span-5 [direction:ltr]">
              {/* Hand-drawn building sketch: ink-on-transparent for light mode,
                  with a white chalk variant swapped in for dark mode (the ink
                  art vanishes on dark surfaces, and CSS-inverting it would
                  wreck its yellow highlights). */}
              {(loc.illustration || loc.illustrationWhite) && (
                <div aria-hidden className="mb-7">
                  {loc.illustration && (
                    <PayloadImage
                      media={loc.illustration}
                      size="thumbnail"
                      alt=""
                      className={`h-28 w-auto object-contain ${
                        loc.illustrationWhite ? 'dark:hidden' : ''
                      }`}
                    />
                  )}
                  {loc.illustrationWhite && (
                    <PayloadImage
                      media={loc.illustrationWhite}
                      size="thumbnail"
                      alt=""
                      className={`h-28 w-auto object-contain ${
                        loc.illustration ? 'hidden dark:block' : 'invert dark:invert-0'
                      }`}
                    />
                  )}
                </div>
              )}
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted/70 mb-3">
                {String(i + 1).padStart(2, '0')} / {loc.city || 'New Zealand'}
              </p>
              <h2 className="display text-5xl sm:text-6xl font-light text-content">{loc.name}</h2>
              {loc.tagline && (
                <p className="mt-5 text-lg text-content/85 leading-relaxed">{loc.tagline}</p>
              )}
              {loc.address && (
                <div className="mt-7 pt-5 border-t border-line/15">
                  <p className="eyebrow mb-1.5">Address</p>
                  <p className="text-content">{loc.address}</p>
                </div>
              )}
              {loc.hours?.length > 0 && (
                <div className="mt-5">
                  <p className="eyebrow mb-1.5">Hours</p>
                  {loc.hours.map((h: any, j: number) => (
                    <p key={j} className="text-content">
                      {h.label}: {h.times}
                      {h.note && <span className="text-muted/70"> · {h.note}</span>}
                    </p>
                  ))}
                </div>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={loc.listButtons?.visitHref || `/dine-with-us/${loc.slug}`}
                  className="btn-primary"
                >
                  {loc.listButtons?.visitLabel?.replace('{name}', loc.name) ||
                    `Visit ${loc.name}`}
                </Link>
                {loc.bookingUrl && (
                  <a href={loc.bookingUrl} target="_blank" rel="noreferrer" className="btn-ghost">
                    {loc.listButtons?.bookLabel || 'Book a table →'}
                  </a>
                )}
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
