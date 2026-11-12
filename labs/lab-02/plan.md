# Plan: Status field + status filter for the Problem Tracker

## Context
Right now every problem looks the same whether it's fresh or already fixed. Adding a status
(open, in progress, solved) lets me see what still needs attention, and a status filter lets me
hide solved problems. Decisions made: each card gets a **status dropdown**; the filter is a
**row of buttons** (All / Open / In progress / Solved).

Constraints from `labs/lab-02/problem-tracker/CLAUDE.md`: plain HTML/CSS/JS in `index.html` only,
no libraries, localStorage only, no multi-user features (so "in progress" means *I'm* working on
it, with no assignee field).

## File to change
`labs/lab-02/problem-tracker/index.html` (the only file)

## Steps

1. **Data: add `status` to each problem**
   - In the form `submit` handler, add `status: "open"` to the object pushed into `problems`.
     New problems always start as open, so the add form doesn't get a status field.
   - Add a `STATUS_LABELS` map (`open → "Open"`, `in-progress → "In progress"`,
     `solved → "Solved"`), following the existing `FREQUENCY_LABELS` pattern.
   - Problems saved before this change have no `status`. Treat them as `"open"` everywhere
     with a small helper `statusOf(problem)` that returns `problem.status || "open"`. Saved data
     isn't rewritten, so old entries keep working (same idea as the existing
     "saved before frequency existed" check).

2. **Card: status badge + status dropdown** (inside `render()`)
   - **Badge:** next to the frequency badge, add `<span class="badge status-<value>">` with the
     text from `STATUS_LABELS`, built the same way as the frequency badge. It always shows,
     because every problem has a status (old ones read as Open). Colors (new CSS beside the
     frequency badge rules):
     - `.badge.status-open        { background: #e1f5e8; color: #1e7a3c; }` (green)
     - `.badge.status-in-progress { background: #f0e6fd; color: #6a2fb5; }` (purple)
     - `.badge.status-solved      { background: #e9ecef; color: #495057; }` (gray)
     These are picked so they don't clash with the frequency colors (red/orange/blue/gray).
     The status badge is labeled by its text, so solved and "rarely" sharing gray is fine.
   - **Dropdown:** for each problem, build a `<select>` with the three options, set to `statusOf(problem)`,
     with a "Status:" label and an `aria-label` that includes the problem title.
   - On `change`: find the problem by `id` in `problems`, set its `status`, call the existing
     `saveProblems()`, then `render()` (so a problem changed to Solved disappears right away if
     the filter is set to Open).
   - Give solved cards a `solved` CSS class (lighter/faded, title struck through) so you can
     tell them apart at a glance under "All".

3. **Filter: button row** (under the search box in `#search-box`)
   - Four `<button type="button" data-status="…">` elements: `all`, `open`, `in-progress`, `solved`.
   - A `let statusFilter = "all";` variable. Clicking a button sets it, marks that button
     active (`aria-pressed="true"` + highlighted style), and calls `render()`.
   - Not saved to localStorage: like the search text, it's view state, not data.

4. **Combine with search in `render()`**
   - Extend the existing `matches` filter: a problem shows only if its title contains the search
     text **and** (`statusFilter === "all"` or `statusOf(problem) === statusFilter`).
   - The existing empty message logic already handles "No problems match your search." Update
     the wording to "No problems match your search or filter." so it makes sense for both.

5. **CSS**
   - Style the filter buttons as outline "pills". The active one uses the existing blue
     (`#2f5bea`). Override the global `button` style so inactive ones are white.
   - `.problem.solved { opacity: 0.6; }` and `.problem.solved h3 { text-decoration: line-through; }`.

## Verification (in the browser)
1. Open `index.html` and refresh. Old problems should show a green **Open** badge.
2. Add a new problem. It should start with a green **Open** badge, and its dropdown should show Open.
3. Change one to **In progress** (badge turns purple) and one to **Solved** (badge turns gray
   and the card fades). Refresh: the statuses stick.
4. Click each filter button. Only matching problems show, and the active button is highlighted.
5. With **Open** selected, change a card to Solved. It disappears from the list.
6. Type in search while a filter is active. Both rules apply together. Pick a combination
   with no results and you should see the "no match" message.
7. Then commit, e.g. "Add status field and status filter to problem tracker".
