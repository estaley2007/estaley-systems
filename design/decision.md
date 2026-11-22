# Design decision: main screen

## Choice

I'm picking **mockup A (step by step)**: `design/mockups/a-step-by-step.html`.

## Why I chose A

I liked the fact that when you seclect what platforms you have, there is a next arrow that switches the screen into the next question. I also liked the colors and the way the select buttons were arranged.

## What I liked or rejected in the other mockups

### B: All on one screen (`design/mockups/b-all-on-one-screen.html`)

- **Liked:** I thought the "update suggestions" button was nice since you could see all the information you've selected in one page
- **Rejected:** I liked the way the move suggestions were orientated on option A more and the colors.

### C: One at a time (`design/mockups/c-one-at-a-time.html`)

- **Liked:** I thought the simplicity was nice and how round the buttons were looked user friendly.
- **Rejected:** I did not like the color choices.

## Check of A against two of Nielsen's heuristics

### Heuristic 1: Visibility of system status

*The system should keep users informed about what is going on.*

**Result: partly met.**

- **Works:** "Step 1 of 3" shows where the user is in the flow.
- **Works:** Selected services change color and say "✓ Selected" (S1-AC2).
- **Works:** The results screen repeats the request and states that availability was not checked (S3-AC4).
- **Gap:** The mockup has no loading screen, so the wait for the AI is not designed yet (S3-AC1).
- **Gap:** The "95 / 500" character count is fixed text and does not change as the user types.

**Fix when building:** Add a loading state between steps 2 and 3, and make the counter live.

### Heuristic 9: Help users recognize, diagnose, and recover from errors

*Error messages should use plain language, name the problem, and suggest a solution.*

**Result: partly met.**

- **Works:** "Pick at least one service." is plain, and selecting a service clears it right away.
- **Works:** "← Try different words" and "← Change services" give users a way back.
- **Gap:** The message appears as soon as no service is selected and Continue is disabled. S1-AC4 says it should appear when the user tries to continue.
- **Gap:** The text box uses a hard 500-character cap, so pasted text over the limit would be cut off with no message. S2-AC5 requires telling the user the limit and keeping their text.
- **Gap:** The mockup does not show the empty-text, AI-failure, or 0-results messages (S2-AC4, S3-AC5, S3-AC6).

**Fix when building:** Check the rules when the user clicks the button, remove the hard cap, and design each missing error state.
