# Sprint 2 Review

## Report

**Plan goal:** Turn the first version into a real system: data that persists with access rules, a
safe way to change it, and an AI feature that has been tested. (The Sprint 2 plan was posted as a
discussion post, not saved in `sprints/`.)

**What was produced:**

- Architecture diagrams of the app: [architecture/diagram.md](../architecture/diagram.md), with
  [code-base-analysis.md](../architecture/code-base-analysis.md) and
  [data-flow.md](../architecture/data-flow.md) (Lab 5)
- Entity-relationship diagram: [architecture/erd.md](../architecture/erd.md); tables in
  [schema.sql](../architecture/schema.sql), seed data in [seed.sql](../architecture/seed.sql)
  (Lab 6)
- Row Level Security on all three tables (`user_services`, `searches`, `suggestions`):
  [policies.sql](../architecture/policies.sql), [grants.sql](../architecture/grants.sql); RLS
  drill in [labs/lab-06/rls-test.md](../labs/lab-06/rls-test.md) (Lab 6)
- Supabase sign-in and saved data in the app: `app/src/components/SignIn.tsx`,
  `app/src/components/AuthGate.tsx`, `app/src/lib/savedData.ts` (Lab 6)
- Weather line from Open-Meteo: `app/src/app/api/weather/route.ts`, `app/src/lib/weather.ts`;
  spec in [specs/weather.md](../specs/weather.md) (Lab 6)
- 9 Vitest tests in `app/src/lib/suggestionRequest.test.ts` and `app/src/lib/suggestions.test.ts`,
  run on every push and pull request by
  [.github/workflows/test.yml](../.github/workflows/test.yml); screenshots of failing and passing
  checks in `labs/lab-07/` (Lab 7)
- Two merged pull requests: #1 (`ci/tests`, test workflow) and #2 (`feature/visible-change`,
  reworded sign-in line) (Lab 7)
- Rollback and roll-forward deploys recorded in [labs/lab-07/deploys.md](../labs/lab-07/deploys.md)
  (Lab 7)
- AI feature spec with cost estimate: [specs/ai-feature.md](../specs/ai-feature.md); prompt moved
  to `app/src/prompts/suggestions.ts`; 14 eval cases in [specs/ai-eval.csv](../specs/ai-eval.csv),
  runner in `app/scripts/run-eval.ts`, three runs in
  [specs/ai-eval-results.md](../specs/ai-eval-results.md) (Lab 8)
- Updated specs: [specs/v1-spec.md](../specs/v1-spec.md) (data and sign-in status, Decision 14 on
  tests), [specs/weather.md](../specs/weather.md)
- Live app: [estaley-systems.vercel.app](https://estaley-systems.vercel.app)

**When the work happened:** 31 commits on `main` from Nov 24 to Dec 11, on 7 days. The busiest
days were Nov 27 (10 commits: Sprint 1 review and discovery files) and Dec 8 (9 commits: Lab 7
tests, CI, and pull requests). Dec 10 had 5 commits (Lab 8).

**Where it got stuck:**

- Nov 27: three interview files were uploaded with "(1)" in their names, then deleted and
  re-added (`8428ef9`, `e76f6bc`, `f86f4c4`).
- Dec 8: a test was broken on purpose and then fixed (`af784fc`, `65258ee`), as Lab 7 asked.
- Dec 10: the eval scored 12/12 with the first prompt, then 7/12 with prompt v2 and 7/14 in the
  third run. Every failure in runs 2 and 3 was a `status 429` (Gemini rate limit), not a wrong
  answer. A branch `fix/gemini-fallback` (falls back to a lighter Gemini model when the main one
  is busy) exists but is not merged.
- Gap of four days between Dec 3 (Lab 6) and Dec 8 (Lab 7) with no commits.

**SDLC phases covered:**

- Analysis: third interview added to `discovery/` and requirements updated (Nov 27).
- Design: architecture diagrams, ERD, schema, and RLS policies in `architecture/`.
- Implementation: Supabase sign-in, saved data, weather route, prompt file in `app/`.
- Testing: Vitest tests, CI workflow, RLS drill, AI eval with 14 cases.
- Deployment: Vercel deploys, including a recorded rollback and roll-forward.

**Against the plan:** Data that persists with access rules exists (Supabase tables with RLS on
every table, connected to sign-in). A safe way to change it exists (tests on every push, changes
merged through pull requests, a recorded rollback). The AI feature has a written eval with more
than ten cases. The latest eval runs were cut short by rate limits, so the prompt v2 results are
incomplete.

## Retro

1. **Did you hit the goal? Yes, partly, or no, and why.**

   _(your answer)_

2. **About how many hours did you spend on this sprint, all in?**

   _(your answer)_

3. **If the plan changed, why?**

   _(your answer)_

4. **Actual difficulty, 1 to 5, and why it differed from what you predicted.**

   _(your answer)_

5. **What will you change next sprint (or on your next project)?**

   _(your answer)_

6. **If this system were going into production for your user, what would you do next, and why?**

   _(your answer)_
