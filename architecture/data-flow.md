# Data Flow: Movie Night Picker

This traces how data moves through the app as of November 30, 2026. It's based on reading the
code, not on a recording of live network requests. File paths start from `app/src/` unless noted
otherwise.

## The short version

- **Loading the app:** the browser gets the page and its files from Vercel. The app's code
  doesn't contact Gemini or a database at this point.
- **Getting suggestions:** the browser sends the user's choices to this app's server. The server
  asks Google Gemini for ideas, checks them, and sends the usable ones back.
- **Saving data:** **this app's code doesn't save the user's choices or suggestions permanently.**
  It keeps them in the open page's temporary memory, called **React state**. Reloading or closing
  the page erases them.

The live app runs on Vercel. During local development, Next.js does the same job on your own
computer.

## 1. When a user first loads the app

1. **The browser asks for the page.** Opening the app sends a `GET /` request to Vercel. `GET`
   asks for information, and `/` means the home page.
2. **Next.js provides the first HTML.** HTML is the page's content and structure.
   - `RootLayout()` in `app/layout.tsx` creates the outer part of the page. This file also sets
     the page's title and description and imports `app/globals.css`.
   - `Home()` in `app/page.tsx` displays `MoviePicker`.
   - `MoviePicker()` in `components/MoviePicker.tsx` starts on step 1. It uses `StepLayout()`
     from `components/StepLayout.tsx` and the `SERVICES` list from `lib/services.ts`.
   - Creating HTML before it reaches the browser is called **prerendering**. Next.js can do this
     when the app is built, so this code may not run again for each visit.
3. **Vercel sends the HTML.** The browser can show step 1 before the page's JavaScript is ready.
4. **The browser gets the other files it needs.** These include CSS for styling, JavaScript for
   interaction, and the tab icon. It may reuse files from its **cache**, which holds saved copies
   of downloaded files.
5. **React makes the page interactive.** It connects functions such as `toggleService()` and
   `continueToMood()` to the page. This is called **hydration**.
6. **The app starts with empty choices.** The `useState()` calls in `MoviePicker()` set these
   starting values:

   | State | Starting value | What it holds |
   |---|---|---|
   | `step` | `1` | The current step |
   | `selectedServices` | `[]` (an empty list) | Selected streaming services |
   | `moodText` | `""` (empty text) | What the user types |
   | `suggestions` | `[]` (an empty list) | Movie and show suggestions |
   | `isLoading` | `false` | Whether the app is waiting for suggestions |
   | `showServiceError`, `showEmptyError`, `showLimitError`, `hasRequestError`, `showNoResults` | `false` | Which messages to show |

**What doesn't happen:** loading the page doesn't call `/api/suggestions`, Gemini, or a database.
The app's code doesn't read cookies, `localStorage`, or any other saved browser data either. The
list of services comes from the app's code.

## 2. When a user asks for suggestions

The main action is clicking **Get 10 suggestions**. The user completes two steps first.

### Before the click: make choices in the browser

1. Selecting a service runs `toggleService()`, which updates `selectedServices`.
2. Clicking **Continue** runs `continueToMood()`. If no service is selected, it shows an error.
   Otherwise, it opens step 2.
3. Typing runs `changeMood()`, which updates `moodText`. Clicking a suggested phrase runs
   `addPhrase()`. If the phrase isn't already there, it adds it by calling `changeMood()`.

These functions are in `components/MoviePicker.tsx`. At this point, the app's code has only put
the choices in React state. It hasn't sent them to its server.

### From the click to the server

1. **The click runs `submitMood()`** in `components/MoviePicker.tsx`. If the text is blank or over
   500 characters, it shows an error and doesn't send a request. The limit is `MAX_MOOD_LENGTH`
   in `lib/mood.ts`.
2. **`submitMood()` calls `requestSuggestions()`** in the same file. It turns on the loading state,
   clears old request messages, and opens step 3. Then it calls `fetchSuggestions()`.
3. **`fetchSuggestions()` sends the request** from `lib/suggestionsClient.ts`:
   - **Method and address:** `POST /api/suggestions`. `POST` sends data for the server to process.
   - **Data:** `moodText` and `selectedServices`, sent as **JSON**, a text format for sharing data.
   - **Time limit:** 30 seconds.

   For example, the data could look like this:

   ```json
   {"moodText":"funny and cozy for the family","selectedServices":["Netflix","Hulu"]}
   ```

   `fetchSuggestions()` first calls `getTestMode()`. Test results are only available during local
   development, so the live app doesn't use them.

### From the server to Gemini

4. **`POST()` receives the request** in `app/api/suggestions/route.ts`. It checks the data format
   and size, then turns the JSON text into data the code can use.
5. **`validateSuggestionRequest()` checks the choices again** in `lib/suggestionRequest.ts`.
   Someone could contact the server without using the app's screens. If the choices are valid,
   it trims spaces from the start and end of the text and removes duplicate services.
6. **`POST()` calls `getGeminiSuggestions()`** in `lib/gemini.ts`. This function:
   - Gets `GEMINI_API_KEY` from the server's private settings. The key isn't sent to the browser.
   - Sends a `POST` request to Gemini with the mood text, selected services, instructions, and
     required answer format. It asks for 12 titles so there are extras if some can't be used.
   - Sends the API key in a **request header**, which carries extra information about a request.
   - Uses `cache: "no-store"` so Next.js doesn't store the response in its fetch cache.
   - Stops waiting after 28 seconds, leaving time to return an error before the browser's
     30-second limit.

### Where the data is saved

**This app's code doesn't save the request or suggestions to a database, file, or application
log.** The server uses them in temporary memory while it handles the request. The mood text and
selected services do leave the app, because they're sent to Google. See [section 3](#3-where-data-is-stored-today).

### From Gemini back to the screen

7. **Gemini sends JSON back to the server.** `getGeminiSuggestions()` reads the answer and passes
   the list to `getUsableSuggestions()` in `lib/suggestions.ts`. That function:
   - Removes suggestions with missing titles, types other than `movie` or `show`, or unrealistic
     years.
   - Uses `titleKey()` to find and remove duplicate titles.
   - Keeps up to 10 usable suggestions.

   It doesn't check whether a title is real or available on the selected services.
8. **The server responds to the browser.** `POST()` in `route.ts` uses `Response.json()` to send
   `{ "suggestions": [...] }`. The status code is `200`, which means the request worked.
9. **`fetchSuggestions()` checks the response.** It checks that the request worked and that the
   response has a list of suggestions. Then it runs `getUsableSuggestions()` again in the browser.
10. **`requestSuggestions()` puts the list in React state** with `setSuggestions(results)`. This is
    temporary memory, not permanent storage. It then turns off the loading state.
11. **React updates the screen.** `MoviePicker()` shows the suggestions on step 3. If there are
    fewer than 10, it says how many it found. If there are none, it returns to step 2 with a
    message and keeps the typed text.

### If something goes wrong

Problems caught before the request is sent show a message on the current step. These are the
errors the server can send after that:

| Problem | Where it's caught | Server response |
|---|---|---|
| The request isn't labeled as JSON | `POST()` in `route.ts` | `415`, `invalid_request` |
| The request is over the 8,000-unit size limit (see the note below) | `POST()` in `route.ts` | `413`, `request_too_large` |
| The request can't be read, or its JSON isn't valid | `POST()` in `route.ts` | `400`, `invalid_request` |
| The mood text or services aren't valid | `validateSuggestionRequest()` | `400`, with `invalid_request`, `empty_mood`, `mood_too_long`, or `invalid_services` |
| Gemini fails, takes over 28 seconds, or sends an answer that can't be read, or the API key is missing | `getGeminiSuggestions()` fails, and `POST()` catches the error | `502`, `ai_failed` |

The size check uses the `content-length` header, measured in bytes, when there is one. It also
checks the length of the text after reading it.

If the server sends one of these errors, the browser can't reach the server, the 30-second limit
runs out, or the response can't be used, `fetchSuggestions()` fails. `requestSuggestions()`
catches the error, clears the suggestions, and shows **Try again**. The selected services and
typed text stay in React state. Clicking **Try again** runs `requestSuggestions()` again.

If Gemini sends valid JSON that isn't a list, `getUsableSuggestions()` returns an empty list. The
app treats that as 0 suggestions, not as an error.

## 3. Where data is stored today

| Place | What's there | How long it lasts |
|---|---|---|
| **React state** in `MoviePicker()` | Current step, selected services, mood text, suggestions, and message settings | Until the page is reloaded or closed |
| **This app's server memory** | The request and Gemini's answer while they're being processed | Temporary; the code doesn't save them for later requests |
| **Google Gemini** | Receives the mood text and selected services, then creates suggestions | Google controls how long it keeps them. `specs/v1-spec.md` says Google may use free-tier requests and responses to improve its products, and human reviewers may read them |
| **App source code** | The service list, suggested phrases, and rules | Until the code changes; this isn't data entered by users |
| **Server settings** | `GEMINI_API_KEY`, stored in Vercel for the live app and in the git-ignored `app/.env.local` for local development | Until the setting is changed or removed; this isn't user data |
| **Browser cache** | May have copies of the page, CSS, JavaScript, and icon | Depends on the browser and Vercel's cache settings |
| **Database** | None | Nothing is stored |
| **Cookies, `localStorage`, `sessionStorage`, or IndexedDB** | The app's code doesn't use these | Nothing is stored by the app's code |

The app's code doesn't log the mood text. Vercel may keep its own technical records, such as
when a request happened and its status code. Those settings weren't checked for this document.

### What would be lost if the user cleared their browser?

It depends on what the user does:

| Action | What happens |
|---|---|
| **Clears cookies and other saved site data** | No saved choices or suggestions are lost, because this app's code doesn't save any there. This doesn't directly erase React state if the page stays open. |
| **Clears cached files** | No choices or suggestions are lost. The browser downloads the app's files again when it needs them. |
| **Reloads or closes the page, including while clearing browser data** | The current step, selected services, mood text, suggestions, and messages are lost. A reload starts again at step 1. |

After a reload, this app can't bring back the user's choices or suggestions. The user has to
enter their choices again, and the new suggestions may be different.

**Clearing the browser doesn't delete data already sent to Google.** It also doesn't change the
app's code or its API key.
