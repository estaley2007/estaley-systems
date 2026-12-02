-- Movie Night Picker: Row Level Security (RLS) policies.
-- Run this once, after schema.sql. Running it again causes a "policy already exists"
-- error and changes nothing.
--
-- Each signed-in user can select, insert, update, and delete only their own rows.
--
-- authenticated: the database role Supabase uses for signed-in users.
--   There are no policies for anon (people who aren't signed in), so RLS gives
--   them no access to any rows.
-- auth.uid(): the signed-in user's ID.
-- USING: checks rows already in the table.
-- WITH CHECK: checks new or changed rows before they're saved.

-- If any statement fails, none of the changes are saved.
begin;

-- ---------- user_services ----------

-- Turn on RLS. This is harmless if it's already on.
alter table public.user_services enable row level security;

-- Users can view only their own saved services.
create policy "Users can select their own services"
  on public.user_services
  for select
  to authenticated
  using (user_id = auth.uid());

-- Users can add services only for themselves.
create policy "Users can insert their own services"
  on public.user_services
  for insert
  to authenticated
  with check (user_id = auth.uid());

-- Users can change only their own services and can't give them to another user.
create policy "Users can update their own services"
  on public.user_services
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Users can delete only their own services.
create policy "Users can delete their own services"
  on public.user_services
  for delete
  to authenticated
  using (user_id = auth.uid());

-- ---------- searches ----------

-- Turn on RLS. This is harmless if it's already on.
alter table public.searches enable row level security;

-- Users can view only their own searches.
create policy "Users can select their own searches"
  on public.searches
  for select
  to authenticated
  using (user_id = auth.uid());

-- Users can add searches only for themselves.
create policy "Users can insert their own searches"
  on public.searches
  for insert
  to authenticated
  with check (user_id = auth.uid());

-- Users can change only their own searches and can't give them to another user.
create policy "Users can update their own searches"
  on public.searches
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Users can delete only their own searches.
-- Deleting a search also deletes its suggestions (see schema.sql).
create policy "Users can delete their own searches"
  on public.searches
  for delete
  to authenticated
  using (user_id = auth.uid());

-- ---------- suggestions ----------

-- Turn on RLS. This is harmless if it's already on.
alter table public.suggestions enable row level security;

-- Users can view only their own suggestions.
create policy "Users can select their own suggestions"
  on public.suggestions
  for select
  to authenticated
  using (user_id = auth.uid());

-- Users can add suggestions only for themselves.
-- The composite foreign key in schema.sql also requires the search to be theirs.
create policy "Users can insert their own suggestions"
  on public.suggestions
  for insert
  to authenticated
  with check (user_id = auth.uid());

-- Users can change only their own suggestions and can't give them to another user.
create policy "Users can update their own suggestions"
  on public.suggestions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Users can delete only their own suggestions.
create policy "Users can delete their own suggestions"
  on public.suggestions
  for delete
  to authenticated
  using (user_id = auth.uid());

commit;
