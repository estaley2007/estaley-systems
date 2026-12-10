# AI feature: mood-based movie and show suggestions

## Spec

**Pattern:** Draft/classify hybrid with a fixed output shape. **In:** the viewer's mood text (up to
500 characters) and the streaming services they picked. **Out:** a JSON list of 12 titles, each
`{ title, type: "movie" | "show", releaseYear }`, enforced by Gemini's response schema and then
filtered on the server by `getUsableSuggestions` (drops blanks, bad types, impossible years and
duplicates, keeps up to 10). **What the user does with it:** picks something to watch from the
list. **When the model is wrong:** a bad item is dropped silently; if the call fails, times out or
returns nothing usable, the user sees a clear error and can try again or change their mood text.
The model call lives only in the server route `app/src/app/api/suggestions/route.ts`; the key
(`GEMINI_API_KEY`) is read from the environment and never reaches the browser. The prompt is
versioned in `app/src/prompts/suggestions.ts`.

## Cost estimate

From eval Run 1 (12 calls): **1,393 input + 14,967 output tokens**, about **116 in / 1,247 out
per call**. Output is most of it: 12 titles as JSON plus the model's "thinking" tokens, which are
billed as output.

Model: `gemini-3.6-flash`. Published price is $1.50 / 1M input and $7.50 / 1M output tokens, with an
introductory price of $0.75 / $3.75 through Dec 31, 2026.

| | Intro price ($0.75 / $3.75) | List price ($1.50 / $7.50) |
|---|---|---|
| Per call | 116 × $0.75/1M + 1,247 × $3.75/1M ≈ **$0.0048** | ≈ **$0.0095** |
| Per month (20 calls/day × 30 = 600) | ≈ **$2.86** | ≈ **$5.72** |

On the free tier it costs $0, but the free tier has a low per-minute rate limit: eval Run 2 got
`429` errors when the calls came in quickly. For one user picking a movie 20 times a day that is
fine. A real launch with many users would need the paid tier.

**Worth it?** Yes. A few dollars a month (or free) is very cheap for saving the user from scrolling
several streaming apps. Ways to cut cost: ask for fewer than 12 titles, or turn down thinking,
since output tokens are about 98% of the bill.
