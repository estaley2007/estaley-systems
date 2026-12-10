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

COST_PLACEHOLDER
