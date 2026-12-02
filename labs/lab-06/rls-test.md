# Lab 6: Two-account RLS test

Tested on December 2, 2026, with the app running locally at `localhost:3001/?fake=many` and the
Supabase dev project. Test users A and B are fake accounts. No passwords or tokens are recorded here.

**Order of tests:** the three database tests in section 2 ran around 1:40 PM, before the app's saving
was fixed. At that point, A had only the 3 seed searches and B had 2. The app test in section 1
ran around 2:08 PM, after saving was fixed, so the new searches from that test aren't in section 2's
counts.

## 1. In the app

1. A signed in and submitted the search "funny and cozy for the family".
2. B signed in.
   - The app pre-selected only B's services (Netflix and HBO Max), not A's (Netflix, Hulu, and
     Disney+).
   - B submitted the search "something light to rewatch" and got suggestions.
   - B couldn't see A's search anywhere in the app.

The suggestion titles matched A's only because `?fake=many` returns the same fake list to everyone.

The app has no screen for viewing, editing, or deleting past searches, so B had no way to reach
A's data through the app.

## 2. In the database

These tests used [rls-check.mjs](rls-check.mjs), signed in as A. It counts the rows A can see in
each table and lists their `user_id`s.

| Test | user_services | searches | suggestions | Result |
|---|---|---|---|---|
| RLS on for all tables | 3, all A's | 3, all A's | 3, all A's | PASS |
| RLS off for `searches` only | Limited to A's rows | 5: A's 3 and 2 of B's (`bbdfe8c0…`) | Limited to A's rows | FAIL |
| RLS back on for `searches` | Back to only A's rows | Back to only A's rows | Back to only A's rows | PASS |

With RLS off for `searches`, `user_services` and `suggestions` still showed only A's rows because
RLS was still on for those tables.

## What this shows

Hiding data in the app isn't what protects it, because the app has no screen that lists past
searches. RLS in the database does. When RLS was off for `searches`, a signed-in user could read
another user's searches directly from the database.
