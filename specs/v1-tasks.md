# V1 tasks: Movie night picker

Each task takes 10 to 30 minutes. After each one, the student checks it by hand in the running app, then the task is ticked and committed. V1 has no automated tests (see Decision 14 in [v1-spec.md](v1-spec.md)).

Task numbers stay the same as the approved plan, so there is no task 2 and the early deploy is 10a.

## Setup

- [x] **1. Create the Next.js app, keeping `.env.local`** (20 min). Setup for S1–S3. Check: the starter page opens.
- [x] **3. Add mockup A's colors, fonts, and step layout** (25 min). Setup for S1–S3. Check: the page shows "Step 1 of 3".

## S1: Select my streaming services

- [x] **4. Show the six services, no sign-in** (15 min). S1-AC1. Check: Netflix is listed.
- [x] **5. Select and unselect services** (20 min). S1-AC2, S1-AC3. Check: clicking toggles "✓ Selected".
- [x] **6. Validate Continue and move to step 2** (20 min). S1-AC4, S2-AC1. Check: error with none selected, advances with one.

## S2: Type what I'm in the mood for

- [x] **7. Build the mood screen and privacy notice** (15 min). S2-AC1, S2-AC6. Check: the notice shows before submitting.
- [x] **8. Add a live counter and over-limit message** (20 min). S2-AC5. Check: 501 characters are kept and blocked.
- [ ] **9. Handle empty text and valid submit** (20 min). S2-AC2, S2-AC4. Check: only spaces shows the error.

## S3: Get 10 suggestions (fake data first)

- [ ] **10. Show 10 fake results and the warning** (25 min). S3-AC3, S3-AC4. Check: the list matches mockup A.
- [ ] **10a. First deploy to Vercel** (30 min). Decision 15. Check: the live URL opens and the flow works with fake results.
- [ ] **11. Add the loading state** (15 min). S3-AC1. Check: the indicator appears during the wait.
- [ ] **12. Add the error state and Try again** (20 min). S3-AC5. Check: a fake failure keeps the services and text.
- [ ] **13. Add the 1–9 and 0 result states** (25 min). S3-AC6. Check: fake 4 and fake 0 behave correctly.

## Real suggestions

- [ ] **14. Write the "usable suggestion" rules** (15 min). S3-AC3, S3-AC6, Decision 11. Check: a fake list with duplicates and bad data shows only the usable titles.
- [ ] **15. Create the API route with server-side checks** (25 min). S2-AC3, S2-AC4, S2-AC5. Check: bad requests never reach the AI.
- [ ] **16. Connect the route to Gemini** (30 min). S3-AC2, S3-AC3. Check: one real request returns titles.
- [ ] **17. Add the 30-second limit and Gemini failures** (25 min). S3-AC5. Check: a simulated timeout shows the error.
- [ ] **18. Connect the screens to the real route** (20 min). S2-AC2, S3-AC1 to S3-AC6. Check: the full flow works locally.

## Final checks and release

- [ ] **19. Check that the key and typed text stay private** (15 min). S2-AC3, Decision 9. Check: the key is not in browser files and typed text is not in logs.
- [ ] **20. Walk through every criterion, including phone width** (30 min). All of S1–S3, NFR-1. Check: the checklist passes in under 3 minutes.
- [ ] **21. Redeploy to Vercel and add the key there** (30 min). Decisions 9 and 15. Check: the live URL opens with real suggestions.
- [ ] **22. Repeat the key checks on the live site** (15 min). S1–S3, NFR-2, NFR-3. Check: the full flow works on the live URL.
