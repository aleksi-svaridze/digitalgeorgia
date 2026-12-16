-- Digital Georgia: initial schema.
-- Allowed values in the checks below must match src/lib/constants.ts.

create schema if not exists private;

-- ---------- Tables ----------

-- Email and password live in auth.users, managed by Supabase Auth.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  asset_type text not null check (asset_type in ('website', 'mobile_app')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'sold')),
  rejection_reason text,

  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null check (char_length(btrim(description)) between 1 and 5000),
  price numeric(12, 2) not null check (price >= 0),
  currency text not null check (currency in ('GEL', 'USD')),
  tech_stack text[] not null default '{}',
  -- Paths inside the listing-images bucket.
  image_paths text[] not null default '{}',
  proof_image_paths text[] not null default '{}',
  demo_video_url text check (demo_video_url ~* '^https?://'),

  -- Sellers enter the numbers; *_verified stays false until a source confirms them.
  monthly_revenue numeric(12, 2) check (monthly_revenue >= 0),
  monthly_revenue_verified boolean not null default false,

  -- Websites only
  category text check (category in
    ('ecommerce', 'blog', 'saas', 'corporate', 'service', 'portfolio', 'other')),
  live_url text check (live_url ~* '^https?://'),
  hosting text,
  monthly_traffic bigint check (monthly_traffic >= 0),
  monthly_traffic_verified boolean not null default false,

  -- Mobile apps only
  platform text check (platform in ('ios', 'android', 'both')),
  app_store_url text check (app_store_url ~* '^https?://'),
  play_store_url text check (play_store_url ~* '^https?://'),
  downloads bigint check (downloads >= 0),
  downloads_verified boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint fields_match_asset_type check (
    case asset_type
      when 'website' then
        category is not null and live_url is not null
        and num_nonnulls(platform, app_store_url, play_store_url, downloads) = 0
      when 'mobile_app' then
        platform is not null
        and num_nonnulls(category, live_url, hosting, monthly_traffic) = 0
    end
  ),
  constraint rejection_has_reason check (
    status <> 'rejected' or char_length(btrim(coalesce(rejection_reason, ''))) > 0
  )
);

create index on public.listings (status, asset_type, created_at desc);
create index on public.listings (status, category, created_at desc);
create index on public.listings (seller_id, created_at desc);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  -- Deleting a listing keeps the chat history.
  listing_id uuid references public.listings (id) on delete set null,
  buyer_id uuid not null references public.profiles (id) on delete cascade,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  -- One conversation per buyer and listing.
  unique (listing_id, buyer_id),
  check (buyer_id <> seller_id)
);

create index on public.conversations (buyer_id, last_message_at desc);
create index on public.conversations (seller_id, last_message_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index on public.messages (conversation_id, created_at);

-- ---------- Functions and triggers ----------

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Every new account gets a profile. The role is never taken from user input.
create function private.create_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(
      nullif(left(btrim(new.raw_user_meta_data ->> 'name'), 80), ''),
      'მომხმარებელი'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.create_profile();

-- Keeps moderation in the database, so no client can skip it.
create function private.enforce_listing_rules() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  -- Columns that are not listing content.
  meta constant text[] := array['status', 'rejection_reason', 'updated_at'];
begin
  new.updated_at := now();

  -- Admins, and trusted server access that has no signed-in user.
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.rejection_reason := null;
    new.created_at := now();
    new.monthly_revenue_verified := false;
    new.monthly_traffic_verified := false;
    new.downloads_verified := false;
    return new;
  end if;

  new.id := old.id;
  new.seller_id := old.seller_id;
  new.created_at := old.created_at;
  -- A changed number loses its verification.
  new.monthly_revenue_verified := old.monthly_revenue_verified
    and new.monthly_revenue is not distinct from old.monthly_revenue;
  new.monthly_traffic_verified := old.monthly_traffic_verified
    and new.monthly_traffic is not distinct from old.monthly_traffic;
  new.downloads_verified := old.downloads_verified
    and new.downloads is not distinct from old.downloads;

  if (to_jsonb(new) - meta) is distinct from (to_jsonb(old) - meta) then
    -- Edited content goes back to review.
    new.status := 'pending';
    new.rejection_reason := null;
  elsif old.status = 'approved' and new.status = 'sold' then
    new.rejection_reason := null;
  else
    new.status := old.status;
    new.rejection_reason := old.rejection_reason;
  end if;
  return new;
end;
$$;

create trigger enforce_listing_rules
before insert or update on public.listings
for each row execute function private.enforce_listing_rules();

-- The seller comes from the listing, not from the client.
create function private.set_conversation_seller() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  select seller_id into new.seller_id
  from public.listings where id = new.listing_id;
  return new;
end;
$$;

create trigger set_conversation_seller
before insert on public.conversations
for each row execute function private.set_conversation_seller();

create function private.touch_conversation() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger touch_conversation
after insert on public.messages
for each row execute function private.touch_conversation();

-- ---------- Privileges ----------
-- Start from nothing and grant only what the app needs.

revoke all on public.profiles, public.listings, public.conversations, public.messages
  from anon, authenticated;
grant all on public.profiles, public.listings, public.conversations, public.messages
  to service_role;

-- "role" is not readable; use is_admin() to check the current user.
grant select (id, name, created_at) on public.profiles to anon, authenticated;
grant update (name) on public.profiles to authenticated;

grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

grant select on public.conversations to authenticated;
grant insert (listing_id, buyer_id) on public.conversations to authenticated;

grant select on public.messages to authenticated;
grant insert (conversation_id, sender_id, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ---------- Row Level Security ----------

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "Profiles are public" on public.profiles
for select to anon, authenticated using (true);

create policy "Users edit their own profile" on public.profiles
for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Approved and sold listings are public" on public.listings
for select to anon, authenticated using (status in ('approved', 'sold'));

create policy "Sellers and admins see unpublished listings" on public.listings
for select to authenticated
using (seller_id = (select auth.uid()) or (select public.is_admin()));

create policy "Sellers add their own listings" on public.listings
for insert to authenticated with check (seller_id = (select auth.uid()));

create policy "Sellers and admins edit listings" on public.listings
for update to authenticated
using (seller_id = (select auth.uid()) or (select public.is_admin()))
with check (seller_id = (select auth.uid()) or (select public.is_admin()));

create policy "Sellers and admins delete listings" on public.listings
for delete to authenticated
using (seller_id = (select auth.uid()) or (select public.is_admin()));

create policy "Participants see their conversations" on public.conversations
for select to authenticated
using ((select auth.uid()) in (buyer_id, seller_id));

create policy "Buyers start conversations on approved listings" on public.conversations
for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and exists (
    select 1 from public.listings l
    where l.id = listing_id and l.status = 'approved'
  )
);

-- The subqueries below only see conversations the user takes part in.
create policy "Participants read messages" on public.messages
for select to authenticated
using (exists (select 1 from public.conversations c where c.id = conversation_id));

create policy "Participants send messages" on public.messages
for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and exists (select 1 from public.conversations c where c.id = conversation_id)
);

create policy "Recipients mark messages as read" on public.messages
for update to authenticated
using (
  sender_id <> (select auth.uid())
  and exists (select 1 from public.conversations c where c.id = conversation_id)
)
with check (sender_id <> (select auth.uid()));

-- ---------- Realtime chat ----------

alter publication supabase_realtime add table public.messages;

-- ---------- Images ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-images', 'listing-images', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
);

-- Upload only, into a folder named after the user's id. Clients cannot replace or
-- delete files: that would let them swap an image after a listing was approved.
create policy "Users upload to their own folder" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
