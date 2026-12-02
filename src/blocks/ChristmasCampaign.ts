import type { Block } from 'payload'
import { GALA_NOIR_DEFAULTS } from './GalaNoir'
import { DEFAULT_TREE_SIZE, TREE_SIZES, rowsFor } from '../lib/plate-tree'

// ─────────────────────────────────────────────────────────────────────────────
// Christmas appeal blocks: a live "plate tree" that gains a plate for every new
// monthly gift ($10+) and every $100 given once, plus the section where people
// actually give. Built for the `christmas` page, but both are ordinary blocks.
//
// The tree's totals are read live from Stripe (src/lib/plate-tree.server.ts);
// these fields only set the campaign window, the goal and the copy.
//
// Renderers: src/components/blocks/plate-tree-block.tsx and
// src/components/blocks/campaign-give-block.tsx.
// ─────────────────────────────────────────────────────────────────────────────

export const CHRISTMAS_DEFAULTS = {
  plateTree: {
    heading: 'Help us build a Christmas tree out of *dinner plates*',
    intro:
      'Our restaurants serve a three-course dinner to anyone who walks in, whatever they can pay. This Christmas, every new monthly gift and every $100 given once adds a plate to our tree. Fill it, and the star lights up.',
    monthlyRule: 'A new monthly gift of {amount} or more',
    oneOffRule: 'Every {amount} given once',
    ruleResult: 'adds a plate',
    primaryCtaLabel: 'Give $10 a month',
    primaryCtaUrl: 'https://buy.stripe.com/eVag0McpH070e2I3cd',
    secondaryCtaLabel: 'Give once',
    secondaryCtaUrl: '#give',
    raisedLabel: 'raised so far',
    campaign: {
      // 1 December 2026 00:00 NZDT → 31 December 2026 23:59 NZDT.
      startsAt: '2026-11-30T11:00:00.000Z',
      endsAt: '2026-12-31T10:59:00.000Z',
      goal: String(DEFAULT_TREE_SIZE),
      plateValue: 100,
      minMonthly: 10,
      countMonthly: true,
      monthlyScope: 'pageLinks' as const,
      oneOffScope: 'all' as const,
      offlineAmount: 0,
      tag: 'christmas-2026',
    },
  },

  campaignGive: {
    anchor: 'give',
    heading: 'Add your *plate*',
    body: 'Give monthly or give once. Either way, it goes straight into keeping our doors open and our tables full through the holidays.',
    monthlyHeading: 'Give monthly',
    monthlyBody:
      'Every new monthly gift adds a plate to the tree, and keeps adding meals all year. Secure monthly payments through Stripe.',
    periodLabel: 'a month',
    gifts: GALA_NOIR_DEFAULTS.monthlyGifts.gifts.map((g) => ({ ...g })),
    onceHeading: 'Give once',
    onceBody: 'Every $100 adds a plate. Smaller gifts add up to plates too.',
    amounts: [
      { amount: 100, label: 'One plate' },
      { amount: 200, label: 'Two plates' },
      { amount: 500, label: 'Five plates' },
      { amount: 50, label: 'Half a plate' },
    ],
    footnote:
      'Everybody Eats is a registered charity. Donations of $5 or more are eligible for a 33.33% tax credit from IRD.',
  },
}

const D = CHRISTMAS_DEFAULTS
const italicHint = 'Wrap a word in *asterisks* for italic.'

export const PlateTree: Block = {
  slug: 'plateTree',
  labels: { singular: 'Christmas plate tree', plural: 'Christmas plate trees' },
  imageAltText:
    'A live Christmas tree made of dinner plates that grows with every gift, with the giving buttons beside it',
  fields: [
    {
      type: 'collapsible',
      label: 'Campaign',
      admin: {
        initCollapsed: false,
        description:
          'The total and plates are read live from Stripe for gifts made between the start and end: new monthly gifts and one-off online donations (refunds taken off), scoped by the two "count" settings below. Pay-at-table koha is never counted.',
      },
      fields: [
        {
          name: 'campaign',
          type: 'group',
          label: false,
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'startsAt',
                  type: 'date',
                  required: true,
                  defaultValue: D.plateTree.campaign.startsAt,
                  admin: {
                    width: '50%',
                    date: { pickerAppearance: 'dayAndTime' },
                    description: 'Gifts from this moment on count.',
                  },
                },
                {
                  name: 'endsAt',
                  type: 'date',
                  defaultValue: D.plateTree.campaign.endsAt,
                  admin: {
                    width: '50%',
                    date: { pickerAppearance: 'dayAndTime' },
                    description: 'Optional. The tree stops growing after this.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'goal',
                  type: 'select',
                  required: true,
                  defaultValue: D.plateTree.campaign.goal,
                  options: TREE_SIZES.map((n) => ({
                    label: `${n} plates (${rowsFor(n)} rows)`,
                    value: String(n),
                  })),
                  admin: {
                    width: '50%',
                    description:
                      'How many plates fill the tree and light the star. If giving passes the goal, the tree keeps growing.',
                  },
                },
                {
                  name: 'offlineAmount',
                  type: 'number',
                  min: 0,
                  defaultValue: D.plateTree.campaign.offlineAmount,
                  admin: {
                    width: '50%',
                    description:
                      'Dollars given outside the website (bank transfers, cash, matched gifts). Added to the total raised, and every plate value of it adds a plate.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'plateValue',
                  type: 'number',
                  required: true,
                  min: 1,
                  defaultValue: D.plateTree.campaign.plateValue,
                  admin: {
                    width: '33%',
                    description: 'Dollars given once that add one plate.',
                  },
                },
                {
                  name: 'minMonthly',
                  type: 'number',
                  required: true,
                  min: 0,
                  defaultValue: D.plateTree.campaign.minMonthly,
                  admin: {
                    width: '33%',
                    description: 'Smallest monthly gift (dollars) that adds a plate.',
                  },
                },
                {
                  name: 'countMonthly',
                  type: 'checkbox',
                  defaultValue: D.plateTree.campaign.countMonthly,
                  label: 'Monthly gifts add plates',
                  admin: { width: '33%' },
                },
              ],
            },
            {
              name: 'monthlyScope',
              type: 'select',
              required: true,
              defaultValue: D.plateTree.campaign.monthlyScope,
              options: [
                { label: 'Only gifts through this page’s monthly Payment Links', value: 'pageLinks' },
                { label: 'Every new subscription in Stripe', value: 'all' },
              ],
              admin: {
                description:
                  'Which new monthly gifts count. "This page’s links" matches the prices sold by the Payment Links in the giving section and the main button, so other subscriptions in the Stripe account don’t add plates. Any other page using the same links counts too.',
                condition: (_, siblingData) => siblingData?.countMonthly !== false,
              },
            },
            {
              name: 'oneOffScope',
              type: 'select',
              required: true,
              defaultValue: D.plateTree.campaign.oneOffScope,
              options: [
                { label: 'Every online donation (this page and /donate)', value: 'all' },
                { label: 'Only gifts made on this page (campaign tag)', value: 'campaign' },
              ],
              admin: {
                description:
                  'Which one-off gifts count. "Every online donation" includes people who give through the main /donate page during the campaign.',
              },
            },
            {
              name: 'tag',
              type: 'text',
              defaultValue: D.plateTree.campaign.tag,
              admin: {
                description:
                  'Added to one-off gifts made on this page (Stripe metadata "campaign") so they can be filtered in Stripe reports. Only limits the total when one-off gifts are set to "Only gifts made on this page". Lowercase letters, numbers and dashes.',
              },
              validate: (value: unknown) =>
                !value || /^[a-z0-9-]{1,40}$/.test(String(value))
                  ? true
                  : 'Use lowercase letters, numbers and dashes only (max 40).',
            },
          ],
        },
      ],
    },
    {
      name: 'heading',
      type: 'textarea',
      required: true,
      defaultValue: D.plateTree.heading,
      admin: { description: italicHint },
    },
    { name: 'intro', type: 'textarea', defaultValue: D.plateTree.intro },
    {
      type: 'row',
      fields: [
        {
          name: 'monthlyRule',
          type: 'text',
          defaultValue: D.plateTree.monthlyRule,
          admin: { width: '33%', description: '{amount} is the smallest monthly gift.' },
        },
        {
          name: 'oneOffRule',
          type: 'text',
          defaultValue: D.plateTree.oneOffRule,
          admin: { width: '33%', description: '{amount} is the dollars per plate.' },
        },
        {
          name: 'ruleResult',
          type: 'text',
          defaultValue: D.plateTree.ruleResult,
          admin: { width: '33%', description: 'Shown under each rule.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'primaryCtaLabel',
          type: 'text',
          defaultValue: D.plateTree.primaryCtaLabel,
          admin: { width: '50%' },
        },
        {
          name: 'primaryCtaUrl',
          type: 'text',
          defaultValue: D.plateTree.primaryCtaUrl,
          admin: { width: '50%', description: 'Usually the $10 monthly Stripe Payment Link.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'secondaryCtaLabel',
          type: 'text',
          defaultValue: D.plateTree.secondaryCtaLabel,
          admin: { width: '50%' },
        },
        {
          name: 'secondaryCtaUrl',
          type: 'text',
          defaultValue: D.plateTree.secondaryCtaUrl,
          admin: {
            width: '50%',
            description: '#give scrolls to the "Add your plate" section on this page.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'raisedLabel',
          type: 'text',
          defaultValue: D.plateTree.raisedLabel,
          admin: {
            description:
              'Under the dollar total (one-off and offline gifts, plus the first month of each new monthly gift).',
          },
        },
      ],
    },
  ],
}

export const CampaignGive: Block = {
  slug: 'campaignGive',
  labels: { singular: 'Christmas giving options', plural: 'Christmas giving options' },
  imageAltText: 'Monthly gift amounts beside an embedded one-off donation form',
  fields: [
    {
      name: 'anchor',
      type: 'text',
      defaultValue: D.campaignGive.anchor,
      admin: {
        description:
          'Section id, so a button elsewhere on the page can link to it as #give. Lowercase, no spaces.',
      },
    },
    {
      name: 'heading',
      type: 'textarea',
      defaultValue: D.campaignGive.heading,
      admin: { description: italicHint },
    },
    { name: 'body', type: 'textarea', defaultValue: D.campaignGive.body },
    {
      type: 'collapsible',
      label: 'Monthly',
      fields: [
        { name: 'monthlyHeading', type: 'text', defaultValue: D.campaignGive.monthlyHeading },
        { name: 'monthlyBody', type: 'textarea', defaultValue: D.campaignGive.monthlyBody },
        {
          name: 'periodLabel',
          type: 'text',
          defaultValue: D.campaignGive.periodLabel,
          admin: { description: 'Shown after each amount, e.g. "$10 a month".' },
        },
        {
          name: 'gifts',
          type: 'array',
          labels: { singular: 'Monthly gift', plural: 'Monthly gifts' },
          defaultValue: D.campaignGive.gifts,
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'amount',
                  type: 'number',
                  required: true,
                  admin: { width: '20%', description: 'Dollars a month.' },
                },
                { name: 'blurb', type: 'text', admin: { width: '40%' } },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                  admin: { width: '40%', description: 'Stripe Payment Link for this amount.' },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Once',
      fields: [
        { name: 'onceHeading', type: 'text', defaultValue: D.campaignGive.onceHeading },
        { name: 'onceBody', type: 'textarea', defaultValue: D.campaignGive.onceBody },
        {
          name: 'amounts',
          type: 'array',
          labels: { singular: 'Amount', plural: 'Amounts' },
          minRows: 2,
          maxRows: 4,
          defaultValue: D.campaignGive.amounts,
          admin: { description: 'Quick-pick tiles in the donation form. Four fit best.' },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'amount',
                  type: 'number',
                  required: true,
                  admin: { width: '40%', description: 'Whole dollars.' },
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  admin: { width: '60%', description: 'e.g. "One plate"' },
                },
              ],
            },
          ],
        },
      ],
    },
    { name: 'footnote', type: 'textarea', defaultValue: D.campaignGive.footnote },
  ],
}

export const CHRISTMAS_BLOCKS = [PlateTree, CampaignGive]
