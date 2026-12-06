# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, all arriving at the public marketing site (everybodyeats.nz):

- **Diners**: first-time and regular guests in New Zealand deciding whether to come to a restaurant. Jobs: find a location, hours and tonight's menu, and feel sure they are welcome and will not be judged for what they can pay.
- **Volunteers**: people who want to help run the dinners. Job: understand the role and sign up (handoff to the separate volunteer portal).
- **Donors and sponsors**: individuals (including monthly giving), corporate partners, and event/catering enquirers. Job: see the impact, trust the charity, and give or enquire.

Staff and content editors also use the Payload admin at `/admin` to edit pages, events, journal, menus and settings.

## Product Purpose

Marketing site and CMS for Everybody Eats, a New Zealand registered charity (CC56055) running pay-as-you-feel restaurants from rescued food. The site turns visits into diners, volunteer sign-ups, donations and partnerships, and lets the team publish and edit content without developers. Success is more people at the table, more volunteers and funding, and a team that can ship pages on its own.

## Positioning

Restaurant-quality meals made from rescued ingredients, where each diner pays what they feel they can. Nobody is labelled or asked why. Wasted food, a good meal and belonging are one mechanism, which a generic food bank or an ordinary restaurant could not truthfully claim.

## Operating Context

- Single Next.js 15 (App Router) app hosting the public site and the Payload 3 CMS admin, on Postgres, migrated off Webflow.
- Pages are documents whose `layout` is an array of blocks; the renderer walks that array. Some pages are bespoke (locations, events, journal).
- Live data comes from the volunteer portal (tonight's menu, open status) and Campaign Monitor (newsletter). Payments run through Stripe (site account for pay at table; a separate Trust account for monthly giving).
- Editors work in the admin with live preview and draft/publish.

## Capabilities and Constraints

- Content types: pages, locations, team members, events, journal posts, quotes, FAQs, partners, daily menus; globals for site settings, navigation, footer.
- Campaign and landing blocks exist for seasonal pushes (Christmas, gala, impact, donate).
- Any schema change ships with a migration; the block config, renderer and registration must stay in sync (see CLAUDE.md).
- Display and body copy conventions: `<em>` / `*asterisks*` in CMS text renders the editorial italic.
- Opening hours, locations and charity facts live in the CMS, not in code; do not hardcode them in components.

## Brand Commitments

- Name: Everybody Eats. Tagline default: "Making a difference one plate at a time".
- Existing identity (cream, forest, sun, clay, ink palette; Fraunces display with soft italic; Plus Jakarta Sans body) is documented in STYLEGUIDE.md and the live `/styleguide` page, which is the authority for visual decisions.
- Voice is warm, direct, non-patronising: diners are guests, not recipients.

## Evidence on Hand

- Real content migrated from Webflow (data/webflow/, gitignored) and live in the CMS: locations, team, events, journal, partners.
- Impact stats are CMS-edited figures (meals served, food rescued, volunteers). Do not fabricate numbers, testimonials, or partners; use CMS content or placeholders.

## Product Principles

1. **Dignity first.** Copy and layout never frame diners as needy; everyone is a guest at the same table.
2. **Show the mechanism.** Rescued food, pay as you feel and volunteers are the story; make it concrete rather than abstract.
3. **Editors own content.** Anything that changes often (hours, menus, copy, stats) is CMS-driven, never hardcoded.
4. **Faithful to the live system.** The styleguide and tokens are the source of truth; extend them, do not invent parallel ones.
5. **Fast, plain paths to act.** Visit, volunteer, and give are always one clear step away.

## Accessibility & Inclusion

Target WCAG 2.2 AA: sufficient contrast (including dark mode), full keyboard operation, visible focus, reduced-motion support, and plain-language copy for a broad New Zealand audience, including people in financial hardship and older diners.
