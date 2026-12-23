-- Domains, hosting plans and services, next to websites and mobile apps.
-- Allowed values in the checks below must match src/lib/constants.ts.

begin;

alter table public.listings
  -- Domains only. The domain itself is the title.
  add column registrar text check (char_length(registrar) <= 120),
  add column expires_on date;

alter table public.listings
  drop constraint listings_asset_type_check,
  add constraint listings_asset_type_check
    check (asset_type in ('website', 'mobile_app', 'domain', 'hosting', 'service')),

  drop constraint fields_match_asset_type,
  add constraint fields_match_asset_type check (
    case asset_type
      when 'website' then
        category is not null and live_url is not null
        and num_nonnulls(platform, app_store_url, play_store_url, downloads, registrar, expires_on) = 0
      when 'mobile_app' then
        platform is not null
        and num_nonnulls(category, live_url, hosting, monthly_traffic, registrar, expires_on) = 0
      when 'domain' then
        expires_on is not null and title ~ '^[^\s/:@.]+(\.[^\s/:@.]+)+$'
        and num_nonnulls(category, live_url, hosting, monthly_traffic, platform, app_store_url, play_store_url,
          downloads, monthly_revenue) = 0
      -- live_url is the provider's own website. The price is per month for hosting and "from" for services.
      when 'hosting' then
        live_url is not null
        and num_nonnulls(category, hosting, monthly_traffic, platform, app_store_url, play_store_url,
          downloads, monthly_revenue, registrar, expires_on) = 0
      when 'service' then
        num_nonnulls(category, hosting, monthly_traffic, platform, app_store_url, play_store_url,
          downloads, monthly_revenue, registrar, expires_on) = 0
    end
  ),
  -- Hosting and services have many customers, so they are never "sold".
  add constraint only_assets_are_sold check (status <> 'sold' or asset_type not in ('hosting', 'service'));

commit;
