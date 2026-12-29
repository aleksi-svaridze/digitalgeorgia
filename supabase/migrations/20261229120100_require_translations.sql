-- Run after the site that sends translations is published: the older form cannot save listings under this rule.

create function private.check_translations() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  lang text;
  item jsonb;
  fields constant text[] := case when new.asset_type = 'domain' then array['description'] else array['title', 'description'] end;
begin
  -- Selling or reviewing an older listing does not need translations; editing its text does.
  if tg_op = 'UPDATE' and (new.title, new.description, new.translations) = (old.title, old.description, old.translations) then
    return new;
  end if;
  -- Trusted server access has no signed-in user.
  if new.translations = '{}' and (select auth.uid()) is null then
    return new;
  end if;

  if jsonb_typeof(new.translations) <> 'object' or new.translations - array['en', 'de', 'ru'] <> '{}' then
    raise exception 'Translations must be in en, de and ru' using errcode = '23514';
  end if;
  foreach lang in array array['en', 'de', 'ru'] loop
    item := new.translations -> lang;
    if item is null or jsonb_typeof(item) <> 'object' or item - fields <> '{}'
      or jsonb_typeof(item -> 'description') is distinct from 'string'
      or char_length(btrim(item ->> 'description')) not between 1 and 5000
      or (new.asset_type <> 'domain' and (
        jsonb_typeof(item -> 'title') is distinct from 'string'
        or char_length(btrim(item ->> 'title')) not between 1 and 120
      ))
    then
      raise exception 'The % translation is missing or not valid', lang using errcode = '23514';
    end if;
  end loop;
  return new;
end;
$$;

create trigger check_translations
before insert or update on public.listings
for each row execute function private.check_translations();
