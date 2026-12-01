-- Movie Night Picker: fake data for testing.
-- Run this once, after schema.sql. Both test users must already exist in Supabase Auth.
-- The titles are real, but the searches, reasons, and picks are made up.
--
-- User A: dd7fc6da-26f4-4478-ab59-edb3f7ae7ace
-- User B: bbdfe8c0-f91f-4798-b6be-7b900aff5bcf
--
-- Running this again without clearing the rows causes a duplicate error and adds nothing.

-- If any statement fails, none of the rows are saved.
begin;

-- 5 rows: 3 for User A and 2 for User B. Both users can have Netflix.
insert into public.user_services (user_id, service_name, created_at)
values
  ('dd7fc6da-26f4-4478-ab59-edb3f7ae7ace', 'Netflix', now() - interval '6 days'),
  ('dd7fc6da-26f4-4478-ab59-edb3f7ae7ace', 'Hulu',    now() - interval '6 days'),
  ('dd7fc6da-26f4-4478-ab59-edb3f7ae7ace', 'Disney+', now() - interval '2 days'),
  ('bbdfe8c0-f91f-4798-b6be-7b900aff5bcf', 'Netflix', now() - interval '5 days'),
  ('bbdfe8c0-f91f-4798-b6be-7b900aff5bcf', 'HBO Max', now() - interval '5 days');

-- 5 rows: 3 for User A and 2 for User B.
-- These IDs are set here so the suggestions below can use them.
-- User A's last search has no suggestions, which is allowed (S3-AC6).
insert into public.searches (id, user_id, mood_text, created_at)
values
  ('a0000000-0000-4000-8000-000000000001', 'dd7fc6da-26f4-4478-ab59-edb3f7ae7ace',
   'something funny the whole family can watch', now() - interval '6 days'),
  ('a0000000-0000-4000-8000-000000000002', 'dd7fc6da-26f4-4478-ab59-edb3f7ae7ace',
   'a cozy mystery that is not too scary', now() - interval '2 days'),
  ('a0000000-0000-4000-8000-000000000003', 'dd7fc6da-26f4-4478-ab59-edb3f7ae7ace',
   'a silent western musical set in space', now() - interval '1 day'),
  ('b0000000-0000-4000-8000-000000000001', 'bbdfe8c0-f91f-4798-b6be-7b900aff5bcf',
   'a light comedy for a weeknight', now() - interval '5 days'),
  ('b0000000-0000-4000-8000-000000000002', 'bbdfe8c0-f91f-4798-b6be-7b900aff5bcf',
   'a thoughtful romance for date night', now() - interval '3 days');

-- 6 rows: 3 for User A and 3 for User B.
-- User A picked both suggestions from their first search, which is allowed.
insert into public.suggestions
  (search_id, user_id, title, type, release_year, reason, picked, created_at)
values
  ('a0000000-0000-4000-8000-000000000001', 'dd7fc6da-26f4-4478-ab59-edb3f7ae7ace',
   'Paddington 2', 'movie', 2017,
   'A warm, funny adventure for kids and adults.', true, now() - interval '6 days'),
  ('a0000000-0000-4000-8000-000000000001', 'dd7fc6da-26f4-4478-ab59-edb3f7ae7ace',
   'The Mitchells vs. the Machines', 'movie', 2021,
   'A fast, silly comedy about a family working together.', true, now() - interval '6 days'),
  ('a0000000-0000-4000-8000-000000000002', 'dd7fc6da-26f4-4478-ab59-edb3f7ae7ace',
   'Only Murders in the Building', 'show', 2021,
   'A funny mystery about neighbors trying to solve a case.', false, now() - interval '2 days'),
  ('b0000000-0000-4000-8000-000000000001', 'bbdfe8c0-f91f-4798-b6be-7b900aff5bcf',
   'Abbott Elementary', 'show', 2021,
   'Short, upbeat episodes that work well on a weeknight.', true, now() - interval '5 days'),
  ('b0000000-0000-4000-8000-000000000001', 'bbdfe8c0-f91f-4798-b6be-7b900aff5bcf',
   'School of Rock', 'movie', 2003,
   'An easygoing comedy with lots of music.', false, now() - interval '5 days'),
  ('b0000000-0000-4000-8000-000000000002', 'bbdfe8c0-f91f-4798-b6be-7b900aff5bcf',
   'Past Lives', 'movie', 2023,
   'A quiet, thoughtful story about love and connection.', false, now() - interval '3 days');

commit;
