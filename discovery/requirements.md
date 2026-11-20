# Requirements (first draft)

## User

People deciding what movie or show to watch, either alone or as a group (for example, a family on a movie night).

## Problem

Choosing takes 10–15 minutes (interviews 1 and 2). Without a good option, users settle on something random or rewatch a familiar show; both interviewees described a rewatch. In a group it is harder, because everyone has to agree on one thing (interview 1).

## Functional requirements

| ID | The system must… | Source |
|----|------------------|--------|
| R1 | Let the user select which streaming services they have. | Interview 2 (pays for Netflix) |
| R2 | Let the user type what they are in the mood for (genre, plot, mood, or anything else). | Interview 1 (no good way to narrow choices); interview 2 (prefers typing) |
| R3 | Show 10 suggestions based on that description. | Interviews 1 and 2 (settle on random picks or rewatches) |
| R4 | Only suggest titles available on the services the user selected. | Assumption, to check with users |
| R5 | Let several people add what they want in one session. | Interview 1 (family has to agree on one thing) |

## Non-functional requirements

| ID | Requirement | Source |
|----|-------------|--------|
| N1 | Getting suggestions takes less time than the current 10–15 minutes. Target: under 3 minutes. | Interviews 1 and 2 |
| N2 | Works in a web browser with no account needed for the first version. | Assumption, to check with users |

## Out of scope for Sprint 1

- Voice input (2 minutes of talking). Planned for later; typed input first.
- User accounts, watch history, ratings.

## Open questions

- Should suggestions include shows as well as movies? (Both interviewees talked about shows.)
- Would a group rather talk out loud or each type their own preferences? (Interview 2 prefers typing, at least when watching alone.)
- Should the app help users find something new, or is a good rewatch sometimes what they want? (Both interviewees rewatched.)
- How should the app handle people in a group who want opposite things?