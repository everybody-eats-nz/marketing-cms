---
name: Everybody Eats
description: A warm paper-and-forest system for a pay-as-you-feel charity restaurant, with one bright sun accent and a soft editorial italic.
colors:
  cream-page: "#FDF8EF"
  cream-soft: "#FAF2E4"
  cream-inset: "#F5E9D2"
  cream-deep: "#EDDDB7"
  forest-primary: "#1D5337"
  forest-hover: "#163F2A"
  forest-panel: "#0E2A1C"
  forest-mid: "#2E6438"
  forest-mist: "#D4E3D6"
  sun-accent: "#F8FB69"
  sun-hover: "#EDF03F"
  clay-warm: "#E8A988"
  ink-max: "#1A1410"
  night-surface: "rgb(12 20 16)"
  night-content: "rgb(243 237 224)"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "6rem"
    fontWeight: 300
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "4.75rem"
    fontWeight: 300
    lineHeight: 0.96
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "2.5rem"
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.65rem"
    fontWeight: 500
    letterSpacing: "0.18em"
rounded:
  card: "1.5rem"
  panel: "3rem"
  pill: "999px"
spacing:
  section: "6rem"
  panel: "4rem"
  gutter: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.forest-primary}"
    textColor: "{colors.cream-page}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.forest-hover}"
  button-accent:
    backgroundColor: "{colors.sun-accent}"
    textColor: "{colors.forest-panel}"
    rounded: "{rounded.pill}"
    padding: "12px 24px"
  button-accent-hover:
    backgroundColor: "{colors.sun-hover}"
  card-soft:
    backgroundColor: "{colors.cream-soft}"
    textColor: "{colors.forest-panel}"
    rounded: "{rounded.card}"
    padding: "40px"
  panel-forest:
    backgroundColor: "{colors.forest-panel}"
    textColor: "{colors.cream-page}"
    rounded: "{rounded.panel}"
    padding: "64px"
  panel-sun:
    backgroundColor: "{colors.sun-accent}"
    textColor: "{colors.forest-panel}"
    rounded: "{rounded.panel}"
    padding: "64px"
---

# Design System: Everybody Eats

## Overview

**Creative North Star: "The Communal Table"**

Everybody Eats serves a good meal to everyone at the same table, and the interface should feel like that table: warm cream paper, deep forest panels, generous rounded surfaces, and one bright sun-yellow note that says welcome. Nothing reads as a charity appeal or a corporate template. Guests are hosted, not helped.

Light is the default, set on cream paper with forest-green text rather than black. Dark mode is a near-black forest with warm cream text, not an inversion. Headlines are large, light and tightly leaded in Fraunces, with a single word often tipped into a soft editorial italic. Surfaces are separated by tone and hairlines, with grain for a paper feel; shadows only answer hover.

**Key Characteristics:**
- Cream paper surfaces with forest-green text; ink (#1A1410) is reserved for maximum contrast only.
- Three surface moods: light paper, sun panel, forest panel.
- Pill buttons and 3xl cards: soft, friendly, tactile.
- Light Fraunces display with one `<em>` italic word per heading.
- Sun yellow is accent only, never the primary action surface on light pages.
- Paper grain on heroes and panels; a blurred sun glow on forest panels.

## Colors

A restrained, warm palette: cream and forest carry nearly everything, sun yellow is the single bright note, and clay appears rarely as a tertiary warmth. Semantic tokens (`surface`, `content`, `muted`, `line`) are CSS-variable backed and flip for dark mode; the literal brand ramps stay fixed.

### Primary
- **Deep Forest Green** (#1D5337, `forest-500`): Brand primary. Primary buttons, links, eyebrows, focus-worthy actions.
- **Dark Forest** (#0E2A1C, `forest-700`): Body and heading text on light, and the fill of dark panels.
- **Pressed Forest** (#163F2A, `forest-600`): Primary button hover; inputs on dark panels.

### Secondary
- **Sunshine Yellow** (#F8FB69, `sun-200`): Accent only: CTA buttons, the hero marker highlight, sticker discs, sun panels, text selection. Hover steps to #EDF03F.

### Tertiary
- **Warm Clay** (#E8A988, `clay-200`): Occasional warm accent. Use sparingly.

### Neutral
- **Paper Cream** (#FDF8EF, `cream-50`): Page background.
- **Soft Cream** (#FAF2E4, `cream-100`): Elevated cards and soft panels.
- **Inset Cream** (#F5E9D2, `cream-200`): Insets and dividers.
- **Mist Green** (#D4E3D6, `forest-100`): Light tinted surfaces and chips.
- **Night Forest** (rgb 12 20 16): Dark-mode page surface; panels step to rgb 18 28 22 and 26 38 31.
- **Warm Cream Text** (rgb 243 237 224): Dark-mode text. Secondary text is desaturated green (rgb 168 192 173).

### Named Rules
**The One Bright Note Rule.** Sun yellow is the only saturated accent and appears as a highlight, never a large page background outside a deliberate sun panel. Its rarity is what makes it read as welcome.

**The Green Text Rule.** Body copy is `forest-700` (at ~85% for long-form), not black. Ink is for max-contrast moments only.

**The Hairline Rule.** Dividers are `forest-500` at 5 to 15% opacity, never solid grey.

## Typography

**Display Font:** Fraunces (variable, soft and wonky axes), Georgia fallback
**Body Font:** Plus Jakarta Sans, system-ui fallback
**Label/Mono Font:** JetBrains Mono for numerals and micro-meta

**Character:** A hand-friendly editorial serif at light weight against a clean, open humanist sans. The pairing reads as a restaurant menu rather than an institutional report.

### Hierarchy
- **Display** (300, 6rem to 7.5rem, 0.94 to 0.9): Heroes only; `text-7xl`, rarely `8xl`.
- **Headline** (300, 2.5rem to 4.75rem, ~1): Section headings, typically `text-4xl sm:text-6xl`.
- **Title** (300 to 400, 1.5rem to 1.875rem, 1.25 to 1.4): Card and sub-section titles.
- **Body** (400, 1rem, 1.625): Long-form copy, capped near 65 to 75ch.
- **Label / Eyebrow** (500, 0.65rem, 0.18em tracking, uppercase): Kickers, often preceded by an 8px hairline rule; numbered card eyebrows use mono.

### Named Rules
**The One Italic Rule.** Wrap one word per heading in `<em>` (or `*asterisks*` in CMS text) for the soft editorial italic (weight 230, default axes). More than one dilutes it.

**The Light Display Rule.** Display text is `font-light` with tight leading. Heavy weights do not belong in headlines.

## Layout

A single wide container (`container-wide`, max 88rem, gutters 1.25rem / 2rem / 3rem across breakpoints) holds most sections; `container-tight` (max-w-5xl) holds long-form content. Sections stack with `py-20 sm:py-24`; panels with `py-24 sm:py-32` and inner padding `p-10 sm:p-16`. Layouts are block-based and editorial, with generous whitespace and large type; marquees and fluid stat figures (`.stat-figure`, a real CSS clamp) carry scale. Everything collapses cleanly to a single column on phones.

## Elevation & Depth

Depth is mostly tonal: cream-50 page, cream-100 cards, forest-700 panels, separated by hairlines and rounded silhouettes. Grain (a 5% multiply paper noise, screen blend in dark mode) adds tactility. Shadows appear only in response to interaction.

### Shadow Vocabulary
- **Button lift** (`shadow-lg` with `-translate-y-0.5`): Primary and accent buttons on hover.
- **Card lift** (`shadow-xl` with `-translate-y-1`, 300ms): Interactive cards on hover.
- **Forest glow** (`bg-sun-200/15` circle, `blur-3xl`, 24rem): Decorative warm glow in the lower corner of forest panels.

### Named Rules
**The Flat-At-Rest Rule.** Surfaces carry no shadow at rest. A shadow means the element is responding to the pointer.

**The Clipped Glow Rule.** Grain inherits its host radius, and blurred glows inside rounded panels must be clipped to the panel's corners or they leak past them.

## Shapes

Soft and rounded throughout. Buttons and inputs are full pills; cards use 1.5rem corners; large panels use 3rem. Borders are hairline forest tints. Occasional rotated sun discs ("stickers") overlap hero imagery for a hand-placed feel.

## Components

### Buttons
- **Shape:** Full pill (999px), px-6 py-3, 14px medium.
- **Primary (`btn-primary`):** Forest-500 fill, cream text; hover darkens to forest-600, lifts 2px and gains a shadow.
- **Accent (`btn-accent`):** Sun-200 fill, forest-700 text; marketing CTAs on light or dark.
- **Ghost (`btn-ghost`):** Hairline outline that fills with the content colour on hover. On forest panels use cream borders inverting to cream fill.
- **Inline next link:** Forest-500 text with an arrow whose gap widens on hover.

### Cards / Containers
- **Corner Style:** 1.5rem (`rounded-3xl`).
- **Background:** Cream-100 on light pages; forest-700 inside dark panels.
- **Border:** Optional `forest-500/10` hairline.
- **Internal Padding:** p-10, with numbered mono eyebrows (01, 02).
- **Interaction:** `card-hover` (300ms lift).

### Inputs / Fields
- **Style:** Pill wrapper (cream-100, hairline border, p-1.5) holding a transparent input and a small primary button inside. On dark: forest-600 wrapper, cream text, accent button.
- **Focus:** The input drops its outline inside the wrapper; the wrapper must keep a visible focus treatment to meet WCAG 2.2 AA.

### Navigation
- Plus Jakarta Sans, medium weight, calm hover colour transitions (200ms); light/dark toggle is class-based.

### Forest Panel (signature)
Rounded 3rem forest-700 slab with grain, cream text and the blurred sun glow; used for statements, big numbers and pillars.

### Sun Panel (signature)
Rounded sun-200 slab with forest-700 text for joyful CTAs and quotes.

### Hero Marker Highlight (signature)
A marker-style sun-200 stroke behind the lower half of one keyword; on dark pages it fills the whole word and the text flips to forest-700.

## Do's and Don'ts

### Do:
- **Do** use the semantic tokens (`bg-surface`, `text-content`) so dark mode works, and brand ramps only for fixed brand moments.
- **Do** wrap one word per heading in `<em>`.
- **Do** use `btn-primary`, `btn-accent`, `btn-ghost` rather than ad-hoc button styling.
- **Do** keep body at `forest-700/85` and hairlines at `forest-500/10`.
- **Do** honour `prefers-reduced-motion` and never carry information in motion alone.
- **Do** add grain to anything that should feel like paper.

### Don't:
- **Don't** invent colours, radii or font sizes in components; change `src/styles/brand-tokens.ts`.
- **Don't** use sun yellow as the main action surface on light pages.
- **Don't** put shadows on surfaces at rest.
- **Don't** use heavy display weights or more than one italic word per heading.
- **Don't** use `next/image` directly with Payload media; go through `<PayloadImage>`.
- **Don't** let blurred glows or grain spill past rounded corners.
