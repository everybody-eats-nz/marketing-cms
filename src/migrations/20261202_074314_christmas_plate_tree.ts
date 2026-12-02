import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { pagesSchemaReady } from '../lib/migration-content'

// The Christmas appeal page (/christmas), created here so it exists on deploy
// (scripts/ isn't in the production image and the production database is only
// reachable from inside the container). It's created as a DRAFT so the team can
// review it in the admin and publish when ready. Content is a frozen snapshot of
// CHRISTMAS_DEFAULTS (src/blocks/ChristmasCampaign.ts) as of this migration, so
// a database migrated later gets the same page whatever the defaults become.
const CHRISTMAS_SLUG = 'christmas'

const MONTHLY_GIFTS = [
  {
    amount: 10,
    blurb: 'Help build stronger communities.',
    url: 'https://buy.stripe.com/eVag0McpH070e2I3cd',
  },
  {
    amount: 20,
    blurb: 'Dignified dining for everyone.',
    url: 'https://buy.stripe.com/28odSEdtL070cYE4gi',
  },
  {
    amount: 50,
    blurb: 'Rescue quality food from going to waste.',
    url: 'https://buy.stripe.com/4gw4i4ahz8Dwf6MeUX',
  },
  {
    amount: 100,
    blurb: 'Keep the doors open for everybody.',
    url: 'https://buy.stripe.com/7sI6qcgFX9HA4s87sw',
  },
  {
    amount: 250,
    blurb: 'Bringing people together over food.',
    url: 'https://buy.stripe.com/14k6qc9dv0705wc28d',
  },
  {
    amount: 500,
    blurb: 'Be part of building a more sustainable food system.',
    url: 'https://buy.stripe.com/eVa01O4Xf1b4gaQcMS',
  },
]

const CHRISTMAS_BLOCKS = [
  {
    blockType: 'plateTree',
    campaign: {
      startsAt: '2026-11-30T11:00:00.000Z',
      endsAt: '2026-12-31T10:59:00.000Z',
      goal: '120',
      offlineAmount: 0,
      plateValue: 100,
      minMonthly: 10,
      countMonthly: true,
      monthlyScope: 'pageLinks',
      oneOffScope: 'all',
      tag: 'christmas-2026',
    },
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
  },
  {
    blockType: 'campaignGive',
    anchor: 'give',
    heading: 'Add your *plate*',
    body: 'Give monthly or give once. Either way, it goes straight into keeping our doors open and our tables full through the holidays.',
    monthlyHeading: 'Give monthly',
    monthlyBody:
      'Every new monthly gift adds a plate to the tree, and keeps adding meals all year. Secure monthly payments through Stripe.',
    periodLabel: 'a month',
    gifts: MONTHLY_GIFTS,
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
]

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_plate_tree_campaign_goal" AS ENUM('55', '78', '105', '120', '136', '171', '210', '253', '300', '406', '500');
  CREATE TYPE "public"."enum_pages_blocks_plate_tree_campaign_monthly_scope" AS ENUM('pageLinks', 'all');
  CREATE TYPE "public"."enum_pages_blocks_plate_tree_campaign_one_off_scope" AS ENUM('all', 'campaign');
  CREATE TYPE "public"."enum__pages_v_blocks_plate_tree_campaign_goal" AS ENUM('55', '78', '105', '120', '136', '171', '210', '253', '300', '406', '500');
  CREATE TYPE "public"."enum__pages_v_blocks_plate_tree_campaign_monthly_scope" AS ENUM('pageLinks', 'all');
  CREATE TYPE "public"."enum__pages_v_blocks_plate_tree_campaign_one_off_scope" AS ENUM('all', 'campaign');
  CREATE TABLE "pages_blocks_plate_tree" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"campaign_starts_at" timestamp(3) with time zone DEFAULT '2026-11-30T11:00:00.000Z',
  	"campaign_ends_at" timestamp(3) with time zone DEFAULT '2026-12-31T10:59:00.000Z',
  	"campaign_goal" "enum_pages_blocks_plate_tree_campaign_goal" DEFAULT '120',
  	"campaign_offline_amount" numeric DEFAULT 0,
  	"campaign_plate_value" numeric DEFAULT 100,
  	"campaign_min_monthly" numeric DEFAULT 10,
  	"campaign_count_monthly" boolean DEFAULT true,
  	"campaign_monthly_scope" "enum_pages_blocks_plate_tree_campaign_monthly_scope" DEFAULT 'pageLinks',
  	"campaign_one_off_scope" "enum_pages_blocks_plate_tree_campaign_one_off_scope" DEFAULT 'all',
  	"campaign_tag" varchar DEFAULT 'christmas-2026',
  	"heading" varchar DEFAULT 'Help us build a Christmas tree out of *dinner plates*',
  	"intro" varchar DEFAULT 'Our restaurants serve a three-course dinner to anyone who walks in, whatever they can pay. This Christmas, every new monthly gift and every $100 given once adds a plate to our tree. Fill it, and the star lights up.',
  	"monthly_rule" varchar DEFAULT 'A new monthly gift of {amount} or more',
  	"one_off_rule" varchar DEFAULT 'Every {amount} given once',
  	"rule_result" varchar DEFAULT 'adds a plate',
  	"primary_cta_label" varchar DEFAULT 'Give $10 a month',
  	"primary_cta_url" varchar DEFAULT 'https://buy.stripe.com/eVag0McpH070e2I3cd',
  	"secondary_cta_label" varchar DEFAULT 'Give once',
  	"secondary_cta_url" varchar DEFAULT '#give',
  	"raised_label" varchar DEFAULT 'raised so far',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_campaign_give_gifts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"amount" numeric,
  	"blurb" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_campaign_give_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"amount" numeric,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_campaign_give" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar DEFAULT 'give',
  	"heading" varchar DEFAULT 'Add your *plate*',
  	"body" varchar DEFAULT 'Give monthly or give once. Either way, it goes straight into keeping our doors open and our tables full through the holidays.',
  	"monthly_heading" varchar DEFAULT 'Give monthly',
  	"monthly_body" varchar DEFAULT 'Every new monthly gift adds a plate to the tree, and keeps adding meals all year. Secure monthly payments through Stripe.',
  	"period_label" varchar DEFAULT 'a month',
  	"once_heading" varchar DEFAULT 'Give once',
  	"once_body" varchar DEFAULT 'Every $100 adds a plate. Smaller gifts add up to plates too.',
  	"footnote" varchar DEFAULT 'Everybody Eats is a registered charity. Donations of $5 or more are eligible for a 33.33% tax credit from IRD.',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_plate_tree" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"campaign_starts_at" timestamp(3) with time zone DEFAULT '2026-11-30T11:00:00.000Z',
  	"campaign_ends_at" timestamp(3) with time zone DEFAULT '2026-12-31T10:59:00.000Z',
  	"campaign_goal" "enum__pages_v_blocks_plate_tree_campaign_goal" DEFAULT '120',
  	"campaign_offline_amount" numeric DEFAULT 0,
  	"campaign_plate_value" numeric DEFAULT 100,
  	"campaign_min_monthly" numeric DEFAULT 10,
  	"campaign_count_monthly" boolean DEFAULT true,
  	"campaign_monthly_scope" "enum__pages_v_blocks_plate_tree_campaign_monthly_scope" DEFAULT 'pageLinks',
  	"campaign_one_off_scope" "enum__pages_v_blocks_plate_tree_campaign_one_off_scope" DEFAULT 'all',
  	"campaign_tag" varchar DEFAULT 'christmas-2026',
  	"heading" varchar DEFAULT 'Help us build a Christmas tree out of *dinner plates*',
  	"intro" varchar DEFAULT 'Our restaurants serve a three-course dinner to anyone who walks in, whatever they can pay. This Christmas, every new monthly gift and every $100 given once adds a plate to our tree. Fill it, and the star lights up.',
  	"monthly_rule" varchar DEFAULT 'A new monthly gift of {amount} or more',
  	"one_off_rule" varchar DEFAULT 'Every {amount} given once',
  	"rule_result" varchar DEFAULT 'adds a plate',
  	"primary_cta_label" varchar DEFAULT 'Give $10 a month',
  	"primary_cta_url" varchar DEFAULT 'https://buy.stripe.com/eVag0McpH070e2I3cd',
  	"secondary_cta_label" varchar DEFAULT 'Give once',
  	"secondary_cta_url" varchar DEFAULT '#give',
  	"raised_label" varchar DEFAULT 'raised so far',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_campaign_give_gifts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"amount" numeric,
  	"blurb" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_campaign_give_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"amount" numeric,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_campaign_give" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar DEFAULT 'give',
  	"heading" varchar DEFAULT 'Add your *plate*',
  	"body" varchar DEFAULT 'Give monthly or give once. Either way, it goes straight into keeping our doors open and our tables full through the holidays.',
  	"monthly_heading" varchar DEFAULT 'Give monthly',
  	"monthly_body" varchar DEFAULT 'Every new monthly gift adds a plate to the tree, and keeps adding meals all year. Secure monthly payments through Stripe.',
  	"period_label" varchar DEFAULT 'a month',
  	"once_heading" varchar DEFAULT 'Give once',
  	"once_body" varchar DEFAULT 'Every $100 adds a plate. Smaller gifts add up to plates too.',
  	"footnote" varchar DEFAULT 'Everybody Eats is a registered charity. Donations of $5 or more are eligible for a 33.33% tax credit from IRD.',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_plate_tree" ADD CONSTRAINT "pages_blocks_plate_tree_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_campaign_give_gifts" ADD CONSTRAINT "pages_blocks_campaign_give_gifts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_campaign_give"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_campaign_give_amounts" ADD CONSTRAINT "pages_blocks_campaign_give_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_campaign_give"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_campaign_give" ADD CONSTRAINT "pages_blocks_campaign_give_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_plate_tree" ADD CONSTRAINT "_pages_v_blocks_plate_tree_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_campaign_give_gifts" ADD CONSTRAINT "_pages_v_blocks_campaign_give_gifts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_campaign_give"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_campaign_give_amounts" ADD CONSTRAINT "_pages_v_blocks_campaign_give_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_campaign_give"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_campaign_give" ADD CONSTRAINT "_pages_v_blocks_campaign_give_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_plate_tree_order_idx" ON "pages_blocks_plate_tree" USING btree ("_order");
  CREATE INDEX "pages_blocks_plate_tree_parent_id_idx" ON "pages_blocks_plate_tree" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_plate_tree_path_idx" ON "pages_blocks_plate_tree" USING btree ("_path");
  CREATE INDEX "pages_blocks_campaign_give_gifts_order_idx" ON "pages_blocks_campaign_give_gifts" USING btree ("_order");
  CREATE INDEX "pages_blocks_campaign_give_gifts_parent_id_idx" ON "pages_blocks_campaign_give_gifts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_campaign_give_amounts_order_idx" ON "pages_blocks_campaign_give_amounts" USING btree ("_order");
  CREATE INDEX "pages_blocks_campaign_give_amounts_parent_id_idx" ON "pages_blocks_campaign_give_amounts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_campaign_give_order_idx" ON "pages_blocks_campaign_give" USING btree ("_order");
  CREATE INDEX "pages_blocks_campaign_give_parent_id_idx" ON "pages_blocks_campaign_give" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_campaign_give_path_idx" ON "pages_blocks_campaign_give" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_plate_tree_order_idx" ON "_pages_v_blocks_plate_tree" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_plate_tree_parent_id_idx" ON "_pages_v_blocks_plate_tree" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_plate_tree_path_idx" ON "_pages_v_blocks_plate_tree" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_campaign_give_gifts_order_idx" ON "_pages_v_blocks_campaign_give_gifts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_campaign_give_gifts_parent_id_idx" ON "_pages_v_blocks_campaign_give_gifts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_campaign_give_amounts_order_idx" ON "_pages_v_blocks_campaign_give_amounts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_campaign_give_amounts_parent_id_idx" ON "_pages_v_blocks_campaign_give_amounts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_campaign_give_order_idx" ON "_pages_v_blocks_campaign_give" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_campaign_give_parent_id_idx" ON "_pages_v_blocks_campaign_give" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_campaign_give_path_idx" ON "_pages_v_blocks_campaign_give" USING btree ("_path");`)

  // Skipped when a later migration's tables don't exist yet (fresh database
  // replay); see pagesSchemaReady.
  if (!(await pagesSchemaReady({ db, payload }))) return

  // Never touch an existing page: an editor may already have made one.
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: CHRISTMAS_SLUG } },
    limit: 1,
    depth: 0,
    draft: true,
    req,
  })
  if (existing.docs.length > 0) return

  await payload.create({
    collection: 'pages',
    draft: true,
    data: {
      title: 'Christmas appeal',
      slug: CHRISTMAS_SLUG,
      layout: CHRISTMAS_BLOCKS,
      seo: {
        title: 'Build a Christmas tree of plates',
        description:
          'Every new monthly gift of $10 or more, and every $100 given once, adds a plate to our Christmas tree. Help us fill it and keep our pay-what-you-can restaurants open for everyone.',
      },
      _status: 'draft',
    } as any,
    req,
  })
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // The page's blocks live in the tables dropped below, so it can't outlive them.
  if (await pagesSchemaReady({ db, payload })) {
    await payload.delete({
      collection: 'pages',
      where: { slug: { equals: CHRISTMAS_SLUG } },
      req,
    })
  }

  await db.execute(sql`
   DROP TABLE "pages_blocks_plate_tree" CASCADE;
  DROP TABLE "pages_blocks_campaign_give_gifts" CASCADE;
  DROP TABLE "pages_blocks_campaign_give_amounts" CASCADE;
  DROP TABLE "pages_blocks_campaign_give" CASCADE;
  DROP TABLE "_pages_v_blocks_plate_tree" CASCADE;
  DROP TABLE "_pages_v_blocks_campaign_give_gifts" CASCADE;
  DROP TABLE "_pages_v_blocks_campaign_give_amounts" CASCADE;
  DROP TABLE "_pages_v_blocks_campaign_give" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_plate_tree_campaign_goal";
  DROP TYPE "public"."enum_pages_blocks_plate_tree_campaign_monthly_scope";
  DROP TYPE "public"."enum_pages_blocks_plate_tree_campaign_one_off_scope";
  DROP TYPE "public"."enum__pages_v_blocks_plate_tree_campaign_goal";
  DROP TYPE "public"."enum__pages_v_blocks_plate_tree_campaign_monthly_scope";
  DROP TYPE "public"."enum__pages_v_blocks_plate_tree_campaign_one_off_scope";`)
}
