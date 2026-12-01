-- Movie Night Picker: creates the tables designed in architecture/erd.md.
-- Run this once, before seed.sql. Supabase already provides auth.users.
--
-- WARNING: This file doesn't turn on Row Level Security (RLS) or add access rules.
-- Use only fake data until RLS is on and the rules in policies.sql are in place.

-- Deleting a user from auth.users also deletes all their rows in these tables.

-- If any statement fails, none of the changes are saved.
begin;

-- The streaming services remembered for each user.
create table public.user_services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  service_name text not null,
  created_at timestamptz not null default now(),

  -- A user can't save the same service twice.
  constraint user_services_user_id_service_name_key
    unique (user_id, service_name),

  -- Keep this list the same as app/src/lib/services.ts.
  constraint user_services_service_name_check
    check (service_name in (
      'Netflix',
      'Hulu',
      'Disney+',
      'Prime Video',
      'HBO Max',
      'Apple TV',
      'Paramount+'
    ))
);

-- Each search a user submits, including what they typed.
create table public.searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mood_text text not null,
  created_at timestamptz not null default now(),

  -- The composite foreign key in suggestions needs this unique pair.
  constraint searches_id_user_id_key
    unique (id, user_id)
);

-- The movies and shows suggested for each search.
create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  search_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  type text not null,
  release_year integer not null,
  reason text, -- Can be empty because the app doesn't create reasons yet.
  picked boolean not null default false, -- A search can have more than one pick.
  created_at timestamptz not null default now(),

  -- A suggestion must have the same owner as its search.
  -- Deleting a search also deletes its suggestions.
  constraint suggestions_search_id_user_id_fkey
    foreign key (search_id, user_id)
    references public.searches (id, user_id) on delete cascade,

  constraint suggestions_type_check
    check (type in ('movie', 'show'))
);

commit;
