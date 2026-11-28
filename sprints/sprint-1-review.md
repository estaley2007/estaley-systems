# Sprint 1 Review

## Report

**Plan goal:** By the end of this sprint, there will be a working web app where a group or individual can pick the streaming services they have, select certain things they are in the mood for (genre, plot, or anything), and then get ten movie suggestions that are available on those services.

**Done looks like:** We can know if this goal is met by if someone can use the platform by selecting the things they are in the mood to watch and get suggestions.

*The plan was not committed to the repo (`sprints/` held only `.gitkeep`). The goal and "Done looks like" above were supplied by the student when this review was written. Predicted difficulty in the plan: 4.5.*

**What was produced:**

- Interviews 1 and 2: [discovery/interview-1.md](../discovery/interview-1.md), [discovery/interview-2.md](../discovery/interview-2.md)
- Requirements (problem statement, JTBD, persona, journey map, FRs/NFRs, riskiest assumption, MVP scope): [discovery/requirements.md](../discovery/requirements.md)
- User stories S1–S3 with EARS acceptance criteria: [specs/user-stories.md](../specs/user-stories.md)
- Main flow diagram with error paths: [design/flow.md](../design/flow.md)
- Three mockups and the design decision: [design/mockups/](../design/mockups/), [design/decision.md](../design/decision.md)
- Usability test 1 notes: [design/usability-test-1.md](../design/usability-test-1.md)
- v1 spec and task list: [specs/v1-spec.md](../specs/v1-spec.md), [specs/v1-tasks.md](../specs/v1-tasks.md)
- Next.js app with service selection, mood text with counter and suggested phrases, Gemini suggestions through a server route, and loading, error, partial, and 0-results states: [app/](../app/)
- Deployed app: <https://estaley-systems.vercel.app>
- Lab work: [labs/lab-01/](../labs/lab-01/) to [labs/lab-04/](../labs/lab-04/)

**When the work happened:** 47 commits on 5 days (Nov 12, 13, 16, 19, 22). The busiest day was Nov 22, with 32 commits between 11:37 and 13:58, covering the user stories, flow, mockups, spec, the whole app, and the first deploy. Next was Nov 19, with 7 commits (Lab 3 and requirements). There were no commits Nov 10–11, 14–15, 17–18, 20–21, or 23.

**Where it got stuck:**

- `dfb7594` (Nov 16) fixed typos and punctuation in the Lab 2 reflection.
- `10a9aba` (Nov 19) revised the job to be done in the Lab 3 synthesis after it was first written.
- On Nov 22, the stories and spec were edited again after they were first written: `5e9c887` defined the 0-results path in S3-AC6, `21ac4ef` added the AI privacy notice to S2 and the flow, `28da452` and `c274121` recorded the AI choice and build decisions, and `6e00db6` and `14ecfab` added suggested phrases and Paramount+ after usability test 1. `9159205` showed six services and `6e00db6` made it seven.
- Interview 3 was not committed during the sprint. It was added on Nov 27 through four GitHub web uploads and deletions (`43d4508`, `f86f4c4`, `e76f6bc`, `8428ef9`, `67ded9d`), then renamed (`9daa2c9`) and its date filled in (`b854d11`).

**SDLC phases covered:**

- **Analysis:** interviews, requirements, and user stories (`8b301b3`, `0765ed3`, `5524009`).
- **Design:** flow diagram, three mockups, design decision (`06103d1`, `f671691`).
- **Implementation:** 20 commits touching `app/`, from `c274121` (create Next.js app) to `09b9b4a` (connect screens to Gemini).
- **Testing:** by hand only: the acceptance criteria walkthrough (`435337f`), the key and typed-text privacy check (`eacc4d5`), and usability test 1 (`design/usability-test-1.md`). There are no automated tests (spec Decision 14).
- **Deployment:** first Vercel deploy (`94ecaf3`) and deployment setup recorded (`fc0a6cc`). The live app returned 10 suggestions when checked on Nov 27.

**Against the plan:**

| Plan says | What exists |
|---|---|
| A working web app | Deployed at estaley-systems.vercel.app |
| A group or individual can use it | One person enters services and mood. Letting several people add input (FR-5) is out of v1 scope. |
| Pick the streaming services they have | Seven services to select (S1) |
| Select what they are in the mood for (genre, plot, or anything) | Free-text box with suggested phrases to click (S2) |
| Ten movie suggestions | Ten suggestions, which can be movies or shows (S3, FR-6) |
| Available on those services | Not checked. Services are sent to the AI as a preference, and the app says availability was not checked (FR-4 out of v1 scope). |
| Done looks like: someone selects what they're in the mood for and gets suggestions | The live app does this |

## Retro

**1. Did you hit the goal? Yes, partly, or no, and why.**

Yes it was mostly accomplished.

**2. About how many hours did you spend on this sprint, all in?**

I spent about 5 hours in all on this spirnt.

**3. If the plan changed, why?**

The plan changed a bit because I origonally thought it would be a speach to text service but then I changed it to typing.

**4. Actual difficulty, 1 to 5, and why it differed from what you predicted.**

I think it did end up being a 4.5 out of 5 difficulty since it took so much time to accomplish.

**5. What will you change next sprint (or on your next project)?**

I would make sure to save all my writings because last time I accidently deleted some of them while working.
