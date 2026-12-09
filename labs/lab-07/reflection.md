# Lab 7 – Reflection

## What did your partner's review catch that you missed? What did you catch in theirs?

Ella caught that my open-problem count would be re-announced by a screen reader on every keystroke in the search box, even when the number didn't change. I hadn't tested with VoiceOver, so I didn't realize that would happen. She also suggested showing "No open problems" instead of "0 open problems," which reads better. In her pull request, I caught that her delete button compared the problem objects instead of their ids, which could break if the list were ever sorted or copied. I also noticed there was no keyboard focus style on the Delete button, so keyboard users wouldn't see it highlighted.

## For one test: what would have to be broken for it to fail?

The S2-AC5 test fails if the 500-character limit is raised. When I changed the limit to 600, a 501-character request was accepted instead of rejected, so the test went red. The "exactly 500 characters" test still passed, which shows why you need to test both sides of a limit: one test catches a limit that's too strict, and the other catches one that's too loose.

## Name one piece of technical debt. Is it strategic or accidental? When would you pay it down?

One piece of technical debt is that my tests only check the server rules, not the screens. For example, they check that an empty mood is rejected, but not that the error message actually shows up on the page. This is strategic debt: I chose to test the server logic first because it was faster, and I still check the screens by hand. I'd pay it down before adding more features, by adding browser tests for the main screens. Another example was accidental: the Vercel Preview environment variables were never set up, so every preview build failed until I added them during this lab.
