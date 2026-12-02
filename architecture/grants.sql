-- Let signed-in users use the app tables through the Data API.
-- RLS policies still limit each user to their own rows.
-- Not granted to anon, so signed-out visitors get nothing.
grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.user_services, public.searches, public.suggestions
  to authenticated;
