import * as migration_20260609_234426_initial from './20260609_234426_initial';
import * as migration_20260611_112300_add_illustrations from './20260611_112300_add_illustrations';
import * as migration_20260615_040142_add_enquiry_form_and_corporate_email from './20260615_040142_add_enquiry_form_and_corporate_email';
import * as migration_20260616_031659_add_documents_and_downloads from './20260616_031659_add_documents_and_downloads';
import * as migration_20260616_055922_add_stat_live_metric_and_suffix from './20260616_055922_add_stat_live_metric_and_suffix';
import * as migration_20260616_211500_remove_daily_menus from './20260616_211500_remove_daily_menus';
import * as migration_20260617_014949_add_user_email_verification from './20260617_014949_add_user_email_verification';
import * as migration_20260617_081858_add_donations_and_feedback from './20260617_081858_add_donations_and_feedback';
import * as migration_20260618_050316_add_pay_settings from './20260618_050316_add_pay_settings';
import * as migration_20260618_224443_add_newsletter_pay_settings from './20260618_224443_add_newsletter_pay_settings';
import * as migration_20260619_060311_add_pages_seo_noindex from './20260619_060311_add_pages_seo_noindex';
import * as migration_20260706_210043_add_pages_audit_users from './20260706_210043_add_pages_audit_users';
import * as migration_20260707_053614_add_gala_impact_landing_blocks from './20260707_053614_add_gala_impact_landing_blocks';
import * as migration_20260707_060127_add_menu_location_name from './20260707_060127_add_menu_location_name';
import * as migration_20260707_063527_add_hopper_blocks from './20260707_063527_add_hopper_blocks';
import * as migration_20260707_211739_add_site_settings_announcement from './20260707_211739_add_site_settings_announcement';
import * as migration_20260707_213408_add_cta_strip_tertiary_cta from './20260707_213408_add_cta_strip_tertiary_cta';
import * as migration_20260707_224143_redesign_partners_tiers from './20260707_224143_redesign_partners_tiers';
import * as migration_20260707_230204_add_volunteer_faqs_block_fields from './20260707_230204_add_volunteer_faqs_block_fields';
import * as migration_20260708_042844_add_impact_stories_block from './20260708_042844_add_impact_stories_block';
import * as migration_20260708_044728_add_location_show_in_main_grids from './20260708_044728_add_location_show_in_main_grids';
import * as migration_20260708_214350_add_location_how_it_works from './20260708_214350_add_location_how_it_works';
import * as migration_20260708_223723_rename_impact_people_co2_label from './20260708_223723_rename_impact_people_co2_label';
import * as migration_20260709_025244_swap_impact_co2_to_header from './20260709_025244_swap_impact_co2_to_header';
import * as migration_20260709_025314_add_location_list_buttons from './20260709_025314_add_location_list_buttons';
import * as migration_20260709_055347_add_card_grid_download from './20260709_055347_add_card_grid_download';
import * as migration_20260712_074526_add_gala_noir_blocks from './20260712_074526_add_gala_noir_blocks';
import * as migration_20260712_233042_add_impact_excluded_venues from './20260712_233042_add_impact_excluded_venues';
import * as migration_20260713_013451_add_gala_table_booking_urls from './20260713_013451_add_gala_table_booking_urls';
import * as migration_20260713_020648_add_impact_hide_pay_table from './20260713_020648_add_impact_hide_pay_table';
import * as migration_20260713_021329_add_gala_banner_settings from './20260713_021329_add_gala_banner_settings';
import * as migration_20260715_232934_add_location_closures from './20260715_232934_add_location_closures';
import * as migration_20260728_002328_add_closure_banner_speed from './20260728_002328_add_closure_banner_speed';
import * as migration_20260728_021410_anchor_day_dates_to_nz_timezone from './20260728_021410_anchor_day_dates_to_nz_timezone';
import * as migration_20260731_000355_add_toast_blocks from './20260731_000355_add_toast_blocks';
import * as migration_20260814_205953_add_cafe_banner_settings from './20260814_205953_add_cafe_banner_settings';
import * as migration_20260917_035041_toast_announcement_defaults from './20260917_035041_toast_announcement_defaults';
import * as migration_20260928_044431_add_upload_object_key from './20260928_044431_add_upload_object_key';
import * as migration_20261014_225657_anchor_event_dates_to_nz_timezone from './20261014_225657_anchor_event_dates_to_nz_timezone';
import * as migration_20261019_192056_cafe_closures from './20261019_192056_cafe_closures';
import * as migration_20261021_034654_gala_regular_giving from './20261021_034654_gala_regular_giving';
import * as migration_20261123_190126_payload_3_94_long_fk_names from './20261123_190126_payload_3_94_long_fk_names';
import * as migration_20261202_072626_christmas_plate_tree from './20261202_072626_christmas_plate_tree';

export const migrations = [
  {
    up: migration_20260609_234426_initial.up,
    down: migration_20260609_234426_initial.down,
    name: '20260609_234426_initial',
  },
  {
    up: migration_20260611_112300_add_illustrations.up,
    down: migration_20260611_112300_add_illustrations.down,
    name: '20260611_112300_add_illustrations',
  },
  {
    up: migration_20260615_040142_add_enquiry_form_and_corporate_email.up,
    down: migration_20260615_040142_add_enquiry_form_and_corporate_email.down,
    name: '20260615_040142_add_enquiry_form_and_corporate_email',
  },
  {
    up: migration_20260616_031659_add_documents_and_downloads.up,
    down: migration_20260616_031659_add_documents_and_downloads.down,
    name: '20260616_031659_add_documents_and_downloads',
  },
  {
    up: migration_20260616_055922_add_stat_live_metric_and_suffix.up,
    down: migration_20260616_055922_add_stat_live_metric_and_suffix.down,
    name: '20260616_055922_add_stat_live_metric_and_suffix',
  },
  {
    up: migration_20260616_211500_remove_daily_menus.up,
    down: migration_20260616_211500_remove_daily_menus.down,
    name: '20260616_211500_remove_daily_menus',
  },
  {
    up: migration_20260617_014949_add_user_email_verification.up,
    down: migration_20260617_014949_add_user_email_verification.down,
    name: '20260617_014949_add_user_email_verification',
  },
  {
    up: migration_20260617_081858_add_donations_and_feedback.up,
    down: migration_20260617_081858_add_donations_and_feedback.down,
    name: '20260617_081858_add_donations_and_feedback',
  },
  {
    up: migration_20260618_050316_add_pay_settings.up,
    down: migration_20260618_050316_add_pay_settings.down,
    name: '20260618_050316_add_pay_settings',
  },
  {
    up: migration_20260618_224443_add_newsletter_pay_settings.up,
    down: migration_20260618_224443_add_newsletter_pay_settings.down,
    name: '20260618_224443_add_newsletter_pay_settings',
  },
  {
    up: migration_20260619_060311_add_pages_seo_noindex.up,
    down: migration_20260619_060311_add_pages_seo_noindex.down,
    name: '20260619_060311_add_pages_seo_noindex',
  },
  {
    up: migration_20260706_210043_add_pages_audit_users.up,
    down: migration_20260706_210043_add_pages_audit_users.down,
    name: '20260706_210043_add_pages_audit_users',
  },
  {
    up: migration_20260707_053614_add_gala_impact_landing_blocks.up,
    down: migration_20260707_053614_add_gala_impact_landing_blocks.down,
    name: '20260707_053614_add_gala_impact_landing_blocks',
  },
  {
    up: migration_20260707_060127_add_menu_location_name.up,
    down: migration_20260707_060127_add_menu_location_name.down,
    name: '20260707_060127_add_menu_location_name',
  },
  {
    up: migration_20260707_063527_add_hopper_blocks.up,
    down: migration_20260707_063527_add_hopper_blocks.down,
    name: '20260707_063527_add_hopper_blocks',
  },
  {
    up: migration_20260707_211739_add_site_settings_announcement.up,
    down: migration_20260707_211739_add_site_settings_announcement.down,
    name: '20260707_211739_add_site_settings_announcement',
  },
  {
    up: migration_20260707_213408_add_cta_strip_tertiary_cta.up,
    down: migration_20260707_213408_add_cta_strip_tertiary_cta.down,
    name: '20260707_213408_add_cta_strip_tertiary_cta',
  },
  {
    up: migration_20260707_224143_redesign_partners_tiers.up,
    down: migration_20260707_224143_redesign_partners_tiers.down,
    name: '20260707_224143_redesign_partners_tiers',
  },
  {
    up: migration_20260707_230204_add_volunteer_faqs_block_fields.up,
    down: migration_20260707_230204_add_volunteer_faqs_block_fields.down,
    name: '20260707_230204_add_volunteer_faqs_block_fields',
  },
  {
    up: migration_20260708_042844_add_impact_stories_block.up,
    down: migration_20260708_042844_add_impact_stories_block.down,
    name: '20260708_042844_add_impact_stories_block',
  },
  {
    up: migration_20260708_044728_add_location_show_in_main_grids.up,
    down: migration_20260708_044728_add_location_show_in_main_grids.down,
    name: '20260708_044728_add_location_show_in_main_grids',
  },
  {
    up: migration_20260708_214350_add_location_how_it_works.up,
    down: migration_20260708_214350_add_location_how_it_works.down,
    name: '20260708_214350_add_location_how_it_works',
  },
  {
    up: migration_20260708_223723_rename_impact_people_co2_label.up,
    down: migration_20260708_223723_rename_impact_people_co2_label.down,
    name: '20260708_223723_rename_impact_people_co2_label',
  },
  {
    up: migration_20260709_025244_swap_impact_co2_to_header.up,
    down: migration_20260709_025244_swap_impact_co2_to_header.down,
    name: '20260709_025244_swap_impact_co2_to_header',
  },
  {
    up: migration_20260709_025314_add_location_list_buttons.up,
    down: migration_20260709_025314_add_location_list_buttons.down,
    name: '20260709_025314_add_location_list_buttons',
  },
  {
    up: migration_20260709_055347_add_card_grid_download.up,
    down: migration_20260709_055347_add_card_grid_download.down,
    name: '20260709_055347_add_card_grid_download',
  },
  {
    up: migration_20260712_074526_add_gala_noir_blocks.up,
    down: migration_20260712_074526_add_gala_noir_blocks.down,
    name: '20260712_074526_add_gala_noir_blocks',
  },
  {
    up: migration_20260712_233042_add_impact_excluded_venues.up,
    down: migration_20260712_233042_add_impact_excluded_venues.down,
    name: '20260712_233042_add_impact_excluded_venues',
  },
  {
    up: migration_20260713_013451_add_gala_table_booking_urls.up,
    down: migration_20260713_013451_add_gala_table_booking_urls.down,
    name: '20260713_013451_add_gala_table_booking_urls',
  },
  {
    up: migration_20260713_020648_add_impact_hide_pay_table.up,
    down: migration_20260713_020648_add_impact_hide_pay_table.down,
    name: '20260713_020648_add_impact_hide_pay_table',
  },
  {
    up: migration_20260713_021329_add_gala_banner_settings.up,
    down: migration_20260713_021329_add_gala_banner_settings.down,
    name: '20260713_021329_add_gala_banner_settings',
  },
  {
    up: migration_20260715_232934_add_location_closures.up,
    down: migration_20260715_232934_add_location_closures.down,
    name: '20260715_232934_add_location_closures',
  },
  {
    up: migration_20260728_002328_add_closure_banner_speed.up,
    down: migration_20260728_002328_add_closure_banner_speed.down,
    name: '20260728_002328_add_closure_banner_speed',
  },
  {
    up: migration_20260728_021410_anchor_day_dates_to_nz_timezone.up,
    down: migration_20260728_021410_anchor_day_dates_to_nz_timezone.down,
    name: '20260728_021410_anchor_day_dates_to_nz_timezone',
  },
  {
    up: migration_20260731_000355_add_toast_blocks.up,
    down: migration_20260731_000355_add_toast_blocks.down,
    name: '20260731_000355_add_toast_blocks',
  },
  {
    up: migration_20260814_205953_add_cafe_banner_settings.up,
    down: migration_20260814_205953_add_cafe_banner_settings.down,
    name: '20260814_205953_add_cafe_banner_settings',
  },
  {
    up: migration_20260917_035041_toast_announcement_defaults.up,
    down: migration_20260917_035041_toast_announcement_defaults.down,
    name: '20260917_035041_toast_announcement_defaults',
  },
  {
    up: migration_20260928_044431_add_upload_object_key.up,
    down: migration_20260928_044431_add_upload_object_key.down,
    name: '20260928_044431_add_upload_object_key',
  },
  {
    up: migration_20261014_225657_anchor_event_dates_to_nz_timezone.up,
    down: migration_20261014_225657_anchor_event_dates_to_nz_timezone.down,
    name: '20261014_225657_anchor_event_dates_to_nz_timezone',
  },
  {
    up: migration_20261019_192056_cafe_closures.up,
    down: migration_20261019_192056_cafe_closures.down,
    name: '20261019_192056_cafe_closures',
  },
  {
    up: migration_20261021_034654_gala_regular_giving.up,
    down: migration_20261021_034654_gala_regular_giving.down,
    name: '20261021_034654_gala_regular_giving',
  },
  {
    up: migration_20261123_190126_payload_3_94_long_fk_names.up,
    down: migration_20261123_190126_payload_3_94_long_fk_names.down,
    name: '20261123_190126_payload_3_94_long_fk_names',
  },
  {
    up: migration_20261202_072626_christmas_plate_tree.up,
    down: migration_20261202_072626_christmas_plate_tree.down,
    name: '20261202_072626_christmas_plate_tree',
  },
];
