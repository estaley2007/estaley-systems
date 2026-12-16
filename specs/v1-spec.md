# V1 spec: Movie night picker

## Intent

Movie night picker is for people who stream movies and shows and lose 10–15 minutes deciding what to watch, such as a parent choosing for the family or a college student watching alone. Its job is to take the services they have and a few words about their mood, then quickly give them 10 movie or show ideas so they can spend their time watching instead of scrolling. Full background: [requirements](../discovery/requirements.md).

## Stories and acceptance criteria

The stories and their acceptance criteria are in [user-stories.md](user-stories.md):

- **S1:** Select my streaming services
- **S2:** Type what I'm in the mood for
- **S3:** Get 10 suggestions

## Screens and flow

- **Flow, including errors:** [design/flow.md](../design/flow.md)
- **Chosen mockup:** [mockup A, step by step](../design/mockups/a-step-by-step.html)
- **Why it was chosen:** [design/decision.md](../design/decision.md)

V1 has three steps: choose services, describe the mood, and see suggestions. The loading, AI error, and 0-results states are required by the stories but are not drawn in mockup A.

## Data

V1 uses a Supabase database with accounts. Users sign in through Supabase Auth. The database saves each user's services, searches, and suggestions, so saved data is kept when the page is closed or reloaded. Each user can only see their own data, which Row Level Security (RLS) rules must enforce. The table design is in [erd.md](../architecture/erd.md).

> **Notice:** Your searches are saved to your account, including what you type. Other users can't see them.

**Status (updated for Sprint 2):** the app is connected. Users sign in with Supabase Auth (`app/src/components/SignIn.tsx`, `AuthGate.tsx`), and their services, searches, and suggestions are saved in Supabase with RLS on every table (`app/src/lib/savedData.ts`, `architecture/policies.sql`). Saved data is kept after a reload.

The table below uses the app's field names. The database uses `service_name`, `mood_text`, and `release_year` for `selectedServices` (one row per service), `moodText`, and `releaseYear`. The database design also includes `reason` and `picked`, which the app doesn't have yet.

| Item | Field | Type | Rules |
|---|---|---|---|
| Selection | `selectedServices` | list of text | At least one is required to continue (S1-AC4); remembered between visits (Decision 13) |
| Request | `moodText` | text | Required, 500 characters at most to submit, saved to the database with the user's search, never written to an application log (S2-AC3 to S2-AC5) |
| Suggestion | `title` | text | Required; the 10 titles must be different (S3-AC3) |
| Suggestion | `type` | `movie` or `show` | Required (S3-AC3) |
| Suggestion | `releaseYear` | number | Required (S3-AC3) |

The service options are fixed in the app: Netflix, Hulu, Disney+, Prime Video, HBO Max, Apple TV, and Paramount+.

## Decisions already made

1. **Stack:** Next.js (TypeScript) with Tailwind, deployed to Vercel.
2. **Layout:** Mockup A, step by step.
3. **Availability (FR-4) is out of v1.** Selected services go to the AI as a preference, and the app says availability was not checked.
4. **TV shows (FR-6) are in v1.**
5. **Time limit:** Suggestions time out after 30 seconds.
6. **Length limit:** Typed input is limited to 500 characters.
7. **Over-limit text:** The text box must not silently cut off text over 500 characters. It must show the limit and keep the text (S2-AC5), so the hard cap in mockup A must not be copied into the app.
8. **Privacy:** Users must sign in. Their searches, including typed text, are saved, and each user can only see their own data (NFR-2). Typed text is never written to application logs (S2-AC3).
9. **AI service:** Google Gemini on the free tier, using the `gemini-3.6-flash` model. All Gemini calls happen on the server, never in the browser. The API key is `GEMINI_API_KEY`, kept in `app/.env.local` locally and in Vercel's environment variables when deployed. It must never use the `NEXT_PUBLIC_` prefix, because that would send it to the browser.
10. **Usage limit:** The Gemini key stays on a project with billing off (AI Studio shows Free tier), so reaching Google's free limit shows the normal AI error (S3-AC5) instead of costing money (NFR-3).
11. **Usable suggestion:** A suggestion is usable if it has a non-blank title, a type of `movie` or `show`, a realistic release year, and is not a duplicate. The app asks Gemini for 12 and keeps the first 10 usable ones. V1 does not check that a title is real.
12. **Message wording:** The over-limit message is "Please keep this to 500 characters. You're at N." with the live count (S2-AC5). The AI error is "We couldn't get suggestions right now. Your choices are still here, so please try again." (S3-AC5).
13. **Remembering services:** The app saves each signed-in user's services in `user_services` and remembers them between visits. It does not track which services were used for each search.
14. **Testing:** V1 has Vitest tests in `app/`, run with `npm test`. Each test sits next to the code it checks and is named after its story and criterion, such as "S2-AC5: rejects more than 500 characters". They cover the server's input rules and suggestion filtering (S1-AC4, S2-AC2, S2-AC4, S2-AC5, S3-AC3, S3-AC6), not the screens, so the student still checks the acceptance criteria by hand in the running app after each task.
15. **Deployment:** The app got its first Vercel deploy after task 10 so there was a live URL early. Vercel is connected to the GitHub repo with Root Directory `app`, so every push to `main` updates the live site at <https://estaley-systems.vercel.app>. The task list is in [v1-tasks.md](v1-tasks.md).

## Considered and rejected

- **Mockup B (all on one screen):** Rejected because the student preferred how mockup A arranged the suggestions and preferred its colors. The student did like seeing everything selected on one page with an "Update suggestions" button.
- **Mockup C (one at a time):** Rejected because the student did not like its colors. The student did like its simplicity and round buttons.
- **Filtering by real availability (FR-4):** Rejected for v1 so the basic flow works first. The need is still an unconfirmed assumption: interview 3 found the couple struggles to find something new they both want, so they rewatch or settle, but did not mention which services titles are on. The app warns users instead.

## Out of scope for v1

- **FR-4:** Only suggesting titles verified as available on the selected services.
- **FR-5:** Letting several people add what they want in one session.
- **FR-7:** Talking instead of typing. Interview 2 preferred typing, and it is the hardest part to build.

## Open questions

1. **Closed:** Which AI service will provide the suggestions? Google Gemini, free tier (Decision 9).
2. **Closed:** How will the API key be kept secret, both locally and on Vercel, so it never reaches the browser or the repo? It stays in git-ignored `app/.env.local` locally and in Vercel's environment variables when deployed, and is only read on the server (Decision 9).
3. **Answered:** Does the chosen AI service keep the text it receives, and does that fit the privacy requirement (NFR-2)? The app's own storage is covered by NFR-2: typed text is saved to the user's account, and other users can't see it. NFR-2 doesn't control what Google keeps. The trade-off is that Google may use free-tier requests and responses to improve its products, and human reviewers may read them, so what users type does leave the app. Google's [terms](https://aistudio.google.com/docs/terms) say not to submit sensitive, confidential, or personal information to the free tier.
4. **Closed:** What spending or usage limit will keep AI costs within a student budget (NFR-3)? Billing stays off for the key (Decision 10).
5. **Closed:** What makes a suggestion "usable" when counting results (S3-AC6)? See Decision 11.
6. **Closed:** What exact wording should the 500-character message and the AI error message use (S2-AC5, S3-AC5)? See Decision 12.
7. **Closed:** Should the app remember selected services between visits, or ask every time? Remember them (Decision 13).
8. Will users actually pick a suggestion instead of going back to scrolling or rewatching? This is the riskiest assumption in the requirements.
