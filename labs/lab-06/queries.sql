-- 1. Every search, newest first
select mood_text, created_at
from searches
order by created_at desc;

-- Result:
-- mood_text                                 | created_at
-- a silent western musical set in space     | 2026-11-30 23:03:16+00
-- a cozy mystery that is not too scary      | 2026-11-29 23:03:16+00
-- a thoughtful romance for date night       | 2026-11-28 23:03:16+00
-- a light comedy for a weeknight            | 2026-11-26 23:03:16+00
-- something funny the whole family can watch| 2026-11-25 23:03:16+00
-- (5 rows)


-- 2. Filter: movies that someone picked
select title, release_year
from suggestions
where type = 'movie' and picked = true;

-- Result:
-- title                          | release_year
-- Paddington 2                   | 2017
-- The Mitchells vs. the Machines | 2021
-- (2 rows)


-- 3. Join: each search with its suggestions
select searches.mood_text, suggestions.title, suggestions.type, suggestions.picked
from searches
join suggestions on suggestions.search_id = searches.id
order by searches.created_at desc;

-- Result:
-- mood_text                                  | title                          | type  | picked
-- a cozy mystery that is not too scary       | Only Murders in the Building   | show  | false
-- a thoughtful romance for date night        | Past Lives                     | movie | false
-- a light comedy for a weeknight             | Abbott Elementary              | show  | true
-- a light comedy for a weeknight             | School of Rock                 | movie | false
-- something funny the whole family can watch | Paddington 2                   | movie | true
-- something funny the whole family can watch | The Mitchells vs. the Machines | movie | true
-- (6 rows)
-- Note: "a silent western musical set in space" is missing because it has no
-- suggestions, and a plain JOIN drops rows with no match.


-- 4. Group by: how many users have each service
select service_name, count(*) as user_count
from user_services
group by service_name
order by user_count desc;

-- Result:
-- service_name | user_count
-- Netflix      | 2
-- Disney+      | 1
-- Hulu         | 1
-- HBO Max      | 1
-- (4 rows)


-- 5. A question a real user asked me (interview #2):
-- "Which of our services is it actually on?"
-- They found a movie but had to look up which of their services had it.
-- This query shows each picked movie next to the services the user has.
-- Our database can't say which service the movie is on, because we don't store
-- availability yet (FR-4). That's the gap this user ran into.
select suggestions.title,
       suggestions.release_year,
       string_agg(user_services.service_name, ', ') as services_they_have
from suggestions
join user_services on user_services.user_id = suggestions.user_id
where suggestions.picked = true
group by suggestions.id, suggestions.title, suggestions.release_year;

-- Result:
-- title                          | release_year | services_they_have
-- Paddington 2                   | 2017         | Disney+, Hulu, Netflix
-- The Mitchells vs. the Machines | 2021         | Disney+, Hulu, Netflix
-- Abbott Elementary              | 2021         | HBO Max, Netflix
-- (3 rows)
-- Same problem my user had: it lists every service they have, not the one
-- the movie is actually on. Fixing this needs FR-4 (checking availability).