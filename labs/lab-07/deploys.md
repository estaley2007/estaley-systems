# Lab 7 – Rolling back a bad deploy

## The change

PR #2 (`feature/visible-change`) reworded the first line on the sign-in screen
(`app/src/components/SignIn.tsx`):

- **Before:** Tell us what you're in the mood for and get 10 movie or show ideas.
- **After:** Can't decide what to watch? Tell us your mood and get 10 movie or show ideas.

PR #2 was squash-merged into `main` as `affed04`.

## Preview deploy

Preview URL from PR #2: https://estaley-systems-git-feature-visible-change-estaley.vercel.app

## Rollback

- **Rolled back to:** the production deployment for "Lab 7: screenshots of CI checks" (`cd099ad`), from
  before PR #2: https://vercel.com/estaley/estaley-systems/DmuT6GQzoth2Te2SStJcsKhQiYqW
- **Checked:** the live site showed the old sign-in line.

## Roll forward

- **Promoted:** the PR #2 merge deployment (`affed04`) back to production.
- **Checked:** the live site showed the new sign-in line again.

## Preview build problem

Preview builds first failed with `Missing NEXT_PUBLIC_SUPABASE_URL`. The Supabase and Gemini
environment variables were only set for Production in Vercel. After adding the Preview environment
to those variables, preview builds succeeded.
