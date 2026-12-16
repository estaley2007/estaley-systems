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

   Mostly yes. One of the first things I did was build three Supabase tables (user services,
   searches, and suggestions) with row level security (RLS) on every one of them. This lets users
   sign in and saves their services, searches, and suggestions. My Lab 6 RLS drill proved it
   actually works: with RLS off, 5 searches popped up instead of 3, and 2 of them belonged to user
   B. Turning RLS back on fixed it. I also fixed a design flaw where the owner was stored twice, and
   now a composite foreign key forces each suggestion to match its search's user.

   A safe way to change it was also completed. I have 9 automated tests that run on each push and
   pull request. To test this, I broke a test on purpose to show that it turns red, and then I
   fixed it. I also merged 2 pull requests and recorded a rollback and a roll-forward deploy.

   The reason I say mostly instead of a full yes is the AI feature. I have 14 eval cases and the
   baseline scored 12 out of 12. However, runs 2 and 3 only scored 7 out of 12 and 7 out of 14.
   Every failure was a Gemini free tier rate limit error, not a wrong answer, so I couldn't
   actually tell whether prompt v2 helped. A fix that I think might work is my Gemini fallback
   branch, which exists but hasn't been merged yet.

2. **About how many hours did you spend on this sprint, all in?**

   Honestly, I have spent so much time on this. I would say upwards of 20 hours over the past few
   weeks. I started on November 27th with the Sprint 1 review, the third interview, and file
   cleanup, which took a few hours. From December 1st through 3rd I did Lab 5 (the teardown,
   message wall, and architecture) and Lab 6 (sign-in, RLS, the weather API, and the reflection),
   which was a very big chunk. December 8th to 9th was Lab 7, which was the tests, the pull
   requests with my teammate, and the rollback. December 10th was Lab 8, which was the eval,
   prompt v2, and the 3 runs. Overall it took a lot of time, especially waiting for VS Code to load.

3. **If the plan changed, why?**

   My plan stayed pretty similar overall. Originally I was going to have a talking suggestion box
   instead of a texting one, but one of the people I interviewed said they would rather have a
   texting bar so they can think of their ideas before talking. Also, for people who aren't used to
   talking to AI, it's a little uncomfortable, so I changed that. I also added another TV provider,
   Paramount Plus, which I didn't have originally. And I added back arrows after the AI suggested
   them. I didn't think of having back arrows, but in an app those are obviously very important.

4. **Actual difficulty, 1 to 5, and why it differed from what you predicted.**

   I would say this was about a 4.5, which is what I said originally. It took a lot of time, but it
   made sense towards the end. I haven't really used VS Code or any coding platform before except
   for AI, so I wasn't used to it, but practicing definitely helped me learn how to do it. What made
   it hard was that I didn't know how to attach an AI platform to an app, I didn't know how to code
   very well yet or how to debug errors, and I didn't know there were rate limits. What I was able
   to handle pretty well was understanding why an error happened, which made it easier to fix when
   it happened again. Also, Ella, my teammate, caught a screen reader bug in her review that I
   missed, which was nice to see.

5. **What will you change next sprint (or on your next project)?**

   In my last sprint I said I would make sure to save all my writing, because if you don't hit
   Control S, it gets lost, and that happened to me a few times. So I would make sure to always hit
   Control S. I would also spread the work out better. I feel like I worked on it a lot towards the
   last day, and spreading it out would be better since it takes so much time to load.

6. **If this system were going into production for your user, what would you do next, and why?**

   I would move off of Gemini's free tier and pay for a plan so that it actually works better and
   doesn't hit rate limits. I would also have a whole group sit down on the couch and actually try
   out the app, to see if they catch anything I was missing, since a group is who it's for. I would
   also want to try it on different kinds of devices. It's online, but I've only really tried it
   from my computer and my phone once, so I'd want to test it on different platforms too.
