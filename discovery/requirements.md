# Requirements: Movie night picker

## Problem statement

People who stream movies and shows spend 10–15 minutes deciding what to watch, often several times a week (interviews 1 and 2). When nothing stands out, they settle on something random or rewatch something familiar; all three interviewees ended up rewatching or settling on something that wasn't very good (interviews 1–3). Choosing is harder with more than one person, because everyone has to agree on one thing (interview 1); a couple can almost never find something new they are both in the mood for (interview 3). The cost is time spent scrolling instead of watching, and watching something they didn't really choose.

## Job to be done

When I'm sitting down to watch something, alone or with my family, I want to quickly get a few good options that are on the services I already pay for, so I can spend my time watching instead of scrolling.

## Users and stakeholders

| Role | Who (initials or title) | What they need from the system |
|---|---|---|
| Primary user | Parent who picks for the family (interview 1) | A short list of options the whole family can agree on |
| Primary user | College student watching alone (interview 2) | A fast way to find something new instead of rewatching |
| Primary user | College student watching with a partner (interview 3) | Something good that neither has seen and both are in the mood for |
| Stakeholder (affected) | Other family members watching together | A say in what gets picked |

**Not for:** People who already know what they want to watch, or who want detailed reviews and ratings before choosing.

## Persona

**Dana, 48, parent.** Watches TV most evenings, sometimes alone and sometimes with the family. Pays for a few streaming services. Her goal is to start something good within a few minutes. Her frustration is scrolling for 10–15 minutes and then rewatching an old favorite anyway, and it's even harder when the family has to agree. Current tools: the streaming apps' own home screens.

## Current process (as-is)

1. Open a streaming app (for example, Netflix).
2. Scroll through the home screen and categories.
3. If nothing stands out, try another app or keep scrolling.
4. With family: suggest options out loud until everyone agrees.
5. After 10–15 minutes, settle on something random or rewatch a familiar show.

## Journey map

```mermaid
journey
  title Picking something to watch tonight
  section Starting
    Sit down and open a streaming app: 4: User
  section Searching
    Scroll the home screen: 2: User
    Switch apps or keep scrolling: 1: User
    Ask the family what they want: 2: User, Family
  section Deciding
    Give up and rewatch something familiar: 2: User
    Start watching: 4: User, Family
```

## Functional requirements

| ID | The system shall... | Priority (Must / Should / Could / Won't) | Source |
|---|---|---|---|
| FR-1 | Let the user select the streaming services they have. | Must | Interview 2 (pays for Netflix) |
| FR-2 | Let the user type what they are in the mood for (genre, plot, mood, or anything else). | Must | Interview 2 (prefers typing) |
| FR-3 | Show 10 suggestions based on what the user typed, sending the selected services to the AI as a preference and warning that availability was not checked. | Must | Interviews 1–3 (settle on random picks or rewatches) |
| FR-4 | Only suggest titles verified as available on the services the user selected. | Should | Assumption, still unconfirmed: interview 3 found the couple struggles to find something new they both want, so they rewatch or settle, but did not mention which services titles are on |
| FR-5 | Let several people add what they want in one session. | Should | Interviews 1 and 3 (family, or a couple, has to agree on one thing) |
| FR-6 | Include shows as well as movies. | Must | Interviews 1 and 2 (both talked about shows) |
| FR-7 | Let users talk for 2 minutes instead of typing. | Won't (this sprint) | Interview 2 (prefers typing) |

## Non-functional requirements

| ID | Category (usability, security, performance, privacy, cost) | Requirement | Source |
|---|---|---|---|
| NFR-1 | Usability | A user gets suggestions in under 3 minutes from opening the app, faster than the current 10–15. | Interviews 1 and 2 |
| NFR-2 | Privacy | Users must sign in. The app saves their searches, including what they type, and each user can only see their own data. | Assumption |
| NFR-3 | Cost | The app is free for users; any AI API cost stays within a student budget. | Assumption |

## Riskiest assumption

Users will actually pick one of the app's suggestions instead of going back to scrolling or rewatching. If the suggestions don't beat their habit, the app is pointless. **Test this week:** ask my mom what she's in the mood for, then hand her 10 suggestions I get from an AI chat by hand, and see whether she picks one and watches it.

## MVP scope

**In:** FR-1, FR-2, FR-3, FR-6 (pick services, type what you want, get 10 movie or show suggestions). Selected services go to the AI as a preference, and the app warns that availability was not checked.
**Out:** FR-4 and FR-5 until the basic flow works; FR-7 (voice) because interview 2 preferred typing and it's the hardest part to build.