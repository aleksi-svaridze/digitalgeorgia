-- title and description hold the Georgian text; the other three languages are here:
-- {"en": {"title": "...", "description": "..."}, "de": {...}, "ru": {...}}
-- A domain is its own title in every language, so its translations have only a description.
-- Listings from before this change keep '{}', and their one text is shown in every language.
alter table public.listings add column translations jsonb not null default '{}';
