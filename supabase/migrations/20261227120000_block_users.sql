-- Admins can block users. A blocked user can sign in and read, but cannot add or change listings,
-- upload images or write messages, and their listings leave the public pages. Unblocking restores everything.

begin;

-- Not granted to clients, like "role": others must not see who is blocked.
alter table public.profiles add column blocked_at timestamptz;

create function private.blocked_ids() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select id from public.profiles where blocked_at is not null $$;

-- Whether the current user is blocked.
create function public.is_blocked() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and blocked_at is not null
  );
$$;

-- For admins; everyone else gets an empty list.
create function public.blocked_users() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select id from public.profiles where blocked_at is not null and public.is_admin() $$;

-- Returns false when there is no such user or it is an admin.
create function public.set_blocked(target uuid, blocked boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can block users' using errcode = '42501';
  end if;
  update public.profiles
  set blocked_at = case when blocked then coalesce(blocked_at, now()) end
  where id = target and role <> 'admin';
  return found;
end;
$$;

revoke execute on function public.is_blocked(), public.blocked_users(), public.set_blocked(uuid, boolean) from public, anon;
grant execute on function public.is_blocked(), public.blocked_users(), public.set_blocked(uuid, boolean) to authenticated, service_role;

alter policy "Approved and sold listings are public" on public.listings
using (status in ('approved', 'sold') and seller_id <> all (array(select private.blocked_ids())));

-- Restrictive policies apply on top of the existing ones.
create policy "Blocked users cannot add listings" on public.listings
as restrictive for insert to authenticated with check (not (select public.is_blocked()));

create policy "Blocked users cannot edit listings" on public.listings
as restrictive for update to authenticated using (not (select public.is_blocked()));

create policy "Blocked users cannot start conversations" on public.conversations
as restrictive for insert to authenticated with check (not (select public.is_blocked()));

create policy "Blocked users cannot send messages" on public.messages
as restrictive for insert to authenticated with check (not (select public.is_blocked()));

create policy "Blocked users cannot upload listing images" on storage.objects
as restrictive for insert to authenticated
with check (bucket_id <> 'listing-images' or not (select public.is_blocked()));

commit;
