# Entity Relationship Diagram: Movie Night Picker

**Status:** the tables exist in Supabase with Row Level Security (RLS) on every table, and the app
is connected: users sign in with Supabase Auth and their services, searches, and suggestions are
saved (`app/src/lib/savedData.ts`). This design follows the current
[requirements](../discovery/requirements.md), [user stories](../specs/user-stories.md), and
[v1 spec](../specs/v1-spec.md). The SQL to create the tables is in [schema.sql](schema.sql).

## Diagram

```mermaid
erDiagram
    AUTH_USERS ||--o{ USER_SERVICES : "has"
    AUTH_USERS ||--o{ SEARCHES : "makes"
    AUTH_USERS ||--o{ SUGGESTIONS : "owns"
    SEARCHES ||--o{ SUGGESTIONS : "produces"

    AUTH_USERS {
        uuid id PK "auth.users, managed by Supabase Auth"
    }

    USER_SERVICES {
        uuid id PK
        uuid user_id FK "references auth.users.id, unique with service_name"
        text service_name "CHECK: one of the 7 services, unique with user_id"
        timestamptz created_at
    }

    SEARCHES {
        uuid id PK "unique with user_id"
        uuid user_id FK "references auth.users.id, unique with id"
        text mood_text
        timestamptz created_at
    }

    SUGGESTIONS {
        uuid id PK
        uuid search_id FK "composite FK with user_id to searches"
        uuid user_id FK "references auth.users.id, also in composite FK"
        text title
        text type "CHECK: movie or show"
        integer release_year
        text reason
        boolean picked "more than one pick per search is allowed"
        timestamptz created_at
    }
```

**How to read it:**

- **PK (primary key)** identifies one row. **FK (foreign key)** points to a row in another table.
- `||--o{` means **one to zero or more**. The `||` side is exactly one, and the `o{` side is zero
  or more.
- `AUTH_USERS` stands for `auth.users`, which Supabase creates and manages. Only its `id` is shown.
- **Data types:** `uuid` is a long unique ID, `text` is words, `integer` is a whole number,
  `timestamptz` is a date and time with time zone support, and `boolean` is true or false. The IDs
  and user links use `uuid` because `auth.users.id` does.
- Mermaid can't fully show rules that use more than one column, so they're listed under
  [Constraints](#constraints).

## Relationships

| Relationship | Cardinality | Why |
|---|---|---|
| User to user_services | One to zero or more | A new user may not have saved any services. Each saved service belongs to one user. |
| User to searches | One to zero or more | A new user may not have searched. Each search belongs to one user. |
| User to suggestions | One to zero or more | This is the owner link created by `suggestions.user_id`. |
| Search to suggestions | One to zero or more | A search can return no usable suggestions (S3-AC6). Each suggestion belongs to one search and must have the same owner. |

The diagram allows any number of suggestions per search, so the app must still enforce the limit
of 10.

## Constraints

A **constraint** is a rule the database enforces. A **composite foreign key** is a foreign key
that uses more than one column.

| Table | Constraint | What it does |
|---|---|---|
| All three app tables | Foreign key: `user_id` references `auth.users(id)`, `ON DELETE CASCADE` | Links each row to a user who exists. Deleting the user also deletes the row. |
| `user_services` | Unique: `(user_id, service_name)` | Stops a user from saving the same service twice. |
| `user_services` | `CHECK`: `service_name` is `Netflix`, `Hulu`, `Disney+`, `Prime Video`, `HBO Max`, `Apple TV`, or `Paramount+` | Only allows services the app offers. |
| `searches` | Unique: `(id, user_id)` | Gives the composite foreign key a unique pair of columns to reference. |
| `suggestions` | Composite foreign key: `(search_id, user_id)` references `searches(id, user_id)`, `ON DELETE CASCADE` | Makes sure a suggestion and its search have the same owner. Deleting the search also deletes its suggestions. |
| `suggestions` | `CHECK`: `type` is `movie` or `show` | Blocks any other type. |

**These columns must also be `NOT NULL` (required):** every `user_id`, `suggestions.search_id`,
`user_services.service_name`, and `suggestions.type`. By default, Postgres skips a composite
foreign key check if either column is `NULL`, and a `CHECK` constraint allows `NULL`. Without
`NOT NULL`, empty values could get around these rules.

**Other column rules:** every other column is also `NOT NULL`, except `suggestions.reason`, because
the app doesn't create reasons yet. A **default** is the value used when a new row doesn't provide
one. In the three app tables, `id` defaults to `gen_random_uuid()` and `created_at` to `now()`.
`picked` defaults to `false`.

The service list comes from [services.ts](../app/src/lib/services.ts). If that list changes, the
`CHECK` constraint must change too.

## Normal form check

A **functional dependency** means one value determines another. For example, a search's ID
determines its owner. This is written as `search_id → user_id`. A **candidate key** is a smallest
set of columns that can identify a row.

This check includes the changes below. `id` is a candidate key in each app table. The new unique
constraint makes `(user_id, service_name)` a second candidate key in `user_services`.
`(id, user_id)` isn't a candidate key in `searches` because `id` is already enough to identify a
row. `reason` is treated as belonging to one suggestion, not to a title everywhere. `title` doesn't
determine `type` or `release_year`, because different movies and shows can share a title.

| Table | 1NF: one value per field, no repeating groups | 2NF: no non-key column depends on only part of a candidate key | 3NF: no non-key column depends on another non-key column |
|---|---|---|---|
| `user_services` | Pass: one service per row | Pass: `created_at` depends on the user and service together | Pass |
| `searches` | Pass: `mood_text` is treated as one piece of text | Pass | Pass |
| `suggestions` | Pass: one suggestion per row | Pass: its only candidate key is the single column `id` | **Fails, kept on purpose:** `id → search_id → user_id` |

### The 3NF exception

`suggestions.user_id` repeats the search's owner, which can already be found through `search_id`.
This is a **transitive dependency**: `id` determines `search_id`, which determines `user_id`.

It's kept because every table needs a `user_id`, and it makes the access rules simpler. **The
composite foreign key doesn't make the table pass 3NF.** It stops the repeated owner from being
different from the search's owner.

## Changes from normalization check

Only the first change is about a normal form problem. The others fix design issues found during
the same check.

1. **Matching owners:** `suggestions.user_id` stays, and a composite foreign key to a new unique pair, `searches(id, user_id)`, makes it match the search's owner.
2. **No duplicate services:** A unique constraint on `user_services(user_id, service_name)` stops a user from saving the same service twice.
3. **Valid services:** A `CHECK` constraint limits `service_name` to the seven services the app offers.
4. **Valid types:** A `CHECK` constraint limits `type` to `movie` or `show`.
5. **Required values:** The columns listed under [Constraints](#constraints) are `NOT NULL` so empty values can't get around the new rules.
6. **Release year:** `suggestions` now has an integer `release_year` column so saved suggestions can show the year required by S3-AC3.
7. **Matching name:** `kind` is now `type` to match the app.

## Design choices

- **Deleted accounts:** all four foreign keys use `ON DELETE CASCADE`. Deleting a user's account
  also deletes their services, searches, and suggestions, because the app saves personal searches.
  Deleting only a search also deletes its suggestions. These deletions can't be easily undone.
- **Picks:** a search can have more than one picked suggestion, so there's no limit on `picked`.
- **Services per search:** the database doesn't track which services were used for each search.
  `user_services` only stores the services remembered for each user.
- **Duplicate titles:** the database doesn't block these. The app already removes duplicates, even
  when capitalization, spacing, or punctuation is different, so it must keep doing that before
  saving suggestions.
- **Fields to add to the app:** the app doesn't have `reason` or `picked` yet. Its `releaseYear`
  field will be saved as `release_year`.

`user_id` columns don't protect data by themselves. The tables also need **Row Level Security
(RLS)**, which lets the database control which rows each user can read or change. RLS is needed to
meet the rule that each user can only see their own data (NFR-2). The SQL for those rules is in
[policies.sql](policies.sql).
