# Code Base Analysis: Movie Night Picker

This describes the code in `app/` as of November 30, 2026. Paths are relative to `app/` unless
noted otherwise.

## The short version

- The app asks which streaming services you have and what you're in the mood for, then suggests
  up to 10 movies or shows.
- It's built with **Next.js**, a framework that lets browser code and server code live in one
  project. The screens use **React**, the styling uses **Tailwind CSS**, and the code is written
  in **TypeScript** (JavaScript with added type checks).
- It has **719 lines of app source code**, or **855 lines including configuration**.

Two terms to know:

- **Browser (client):** the user's device. It shows the screens and responds to clicks and typing.
  Users can inspect code sent here, so it must never contain secrets.
- **Server:** a computer that receives requests and sends responses. During development, your own
  computer does this job. Once the app is deployed, the hosting service does it.

### What happens when someone asks for suggestions

```text
BROWSER   MoviePicker.tsx        checks the user's choices
   |      suggestionsClient.ts   sends them to this app's server
   |
   |  POST /api/suggestions
   v
SERVER    route.ts               receives the request
   |      suggestionRequest.ts   checks the choices again
   |      gemini.ts              adds the secret API key and asks Gemini
   |
   |  HTTPS request
   v
GOOGLE    Gemini API             creates suggestions
```

The answer comes back along the same path. `suggestions.ts` removes unusable or duplicate results
on the server, then the browser runs the same checks before showing the list.

The browser never contacts Gemini directly, so the API key can stay on the server. The server
repeats the browser's checks because someone could send it a request without using the app's
screens.

## 1. Every directory and its purpose

`node_modules/` and `.next/` contain many subfolders created by tools. They are each listed
as one directory here.

| Directory | Purpose |
|---|---|
| `app/` (the project root) | Holds the whole web app, including its settings and list of packages. |
| `src/` | Holds the app's source code. |
| `src/app/` | Holds the home page, the layout around it, the main stylesheet, and the browser tab icon. Next.js uses folders and special filenames here to create web addresses. `page.tsx` creates the home page at `/`. |
| `src/app/api/` | Groups the API code. An **API** lets programs talk to each other. This folder has no route file directly inside it, so it doesn't create an address on its own. |
| `src/app/api/suggestions/` | Creates the `/api/suggestions` address with `route.ts`. The browser sends suggestion requests here. |
| `src/components/` | Holds **components**, the building blocks of the screens. |
| `src/lib/` | Holds supporting code, such as shared lists, checks, and the code that makes requests. `lib` is short for "library." |
| `public/` | Holds files the browser can request directly. It has five SVG images, but the current source code doesn't use any of them. |
| `node_modules/` | Holds downloaded packages, including Next.js and React. `npm install` creates it. It isn't saved in Git. |
| `.next/` | Holds files Next.js creates when it runs or builds the app. It isn't saved in Git. |

`src/app/` is a folder *inside* the main `app/` project folder. They have similar names but
different jobs.

## 2. Where each file is used

A file's folder doesn't always tell you where its code runs. Next.js also looks at:

- **The default:** pages and layouts are **Server Components**. The server creates their output,
  and their component code isn't sent to the browser.
- **`"use client"`:** marks a starting point for code sent to the browser. Code it imports can
  be sent too, even if those files don't have the marker. TypeScript types are removed first.
- **`import "server-only"`:** causes an error if browser code tries to import the file.

### Browser: screens and browser requests

| File | Lines | What it does |
|---|---:|---|
| `src/components/MoviePicker.tsx` | 291 | Runs the three-step screens, handles clicks and typing, and remembers choices until the page reloads. It's the only file marked `"use client"`. |
| `src/components/StepLayout.tsx` | 24 | Gives all three steps the same layout. It's included in the browser code because `MoviePicker.tsx` imports it. |
| `src/lib/suggestionsClient.ts` | 44 | Sends choices to `/api/suggestions`, waits up to 30 seconds, and checks the response. |
| `src/app/globals.css` | 20 | Sets the colors, fonts, and basic styles. Tailwind processes it, then the browser uses the finished CSS. |

**"Client" doesn't mean "never on the server."** Next.js also uses `MoviePicker.tsx` and
`StepLayout.tsx` to create the page's first HTML before it reaches the browser. This is called
**prerendering**. React then connects the buttons and text box to that HTML, which is called
**hydration**. `suggestionsClient.ts` can be loaded during prerendering, but its request function
runs only after the user submits their mood or selects "Try again" in the browser.

These image files are also available to the browser, but they aren't counted as code:

- `src/app/favicon.ico` is the browser tab icon.
- `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, and
  `public/window.svg` are the unused images.

### Server: page setup, request handling, and Gemini

| File | Lines | What it does |
|---|---:|---|
| `src/app/layout.tsx` | 15 | Creates the outer HTML for the page and sets its title and description. |
| `src/app/page.tsx` | 5 | Creates the home page by displaying `MoviePicker`. |
| `src/app/api/suggestions/route.ts` | 48 | Receives suggestion requests, checks their format and size, and returns suggestions or an error. |
| `src/lib/suggestionRequest.ts` | 50 | Checks the mood text and selected services. It has no server-only marker, but only server code currently uses it. |
| `src/lib/gemini.ts` | 147 | Uses the secret API key to contact Gemini. It also has sample results for local testing and is marked `server-only`. |

`layout.tsx` and `page.tsx` can run when the app is built, before anyone visits. They still count
as server code because their component code isn't sent to the browser.

### Both: shared rules and lists

| File | Lines | How the browser uses it | How the server uses it |
|---|---:|---|---|
| `src/lib/services.ts` | 10 | Shows the streaming service choices and lists the selected ones in the results message. | Checks that the selected services are on the list. |
| `src/lib/mood.ts` | 12 | Shows the suggested phrases and the 500-character limit. | Uses the same 500-character limit, but not the phrases. |
| `src/lib/suggestions.ts` | 53 | Checks the results returned by this app's server. | Removes unusable results from Gemini's answer. |

Sharing these files keeps the rules the same in both places. If the limit changes in `mood.ts`,
both the browser and server use the new limit once the updated app is running or deployed.

### Configuration: settings for tools and the app

| File | Lines | What it does |
|---|---:|---|
| `package.json` | 26 | Lists the packages the app needs and commands such as `npm run dev`. |
| `next.config.ts` | 17 | Turns on two Next.js features: Cache Components (Next.js can prepare fixed parts of a page early, and the code can choose what else to cache) and Partial Prefetching (by default, only the fixed parts of linked pages are loaded early). It also connects Tailwind to **Turbopack**, the tool that prepares the code to run. |
| `tsconfig.json` | 34 | Sets the TypeScript rules and makes `@/` a shortcut for `src/`. |
| `eslint.config.mjs` | 18 | Sets the rules for **ESLint**, a tool that looks for possible code problems. |
| `.gitignore` | 41 | Lists files Git should ignore, including secrets and generated files. |
| `.env.local` | Not counted | Holds private settings for this computer and is ignored by Git. **It wasn't opened for this analysis.** The server code looks for a setting named `GEMINI_API_KEY`. The deployed app needs that setting in its hosting service because this file isn't in Git. |

Configuration files mostly tell tools how to work, rather than creating the app's screens or
features. Next.js loads `.env.local` on the server. It doesn't include settings in browser code
unless they're deliberately exposed, such as by starting their names with `NEXT_PUBLIC_`. Never
use that prefix for a secret.

### Other files: generated files and documentation

| File | Lines | What it does |
|---|---:|---|
| `package-lock.json` | 6,792 | Records exact package versions so installs are consistent. npm creates it, and it should be saved in Git. |
| `next-env.d.ts` | 7 | Gives TypeScript information about Next.js. Next.js creates it, and Git ignores it. |
| `tsconfig.tsbuildinfo` | Not counted | Helps TypeScript check the code faster next time. TypeScript creates it, and Git ignores it. |
| `README.md` | 36 | Gives the standard Next.js setup instructions. It mentions the Geist font, but this app uses Georgia and system fonts instead. |
| `AGENTS.md` | 9 | Tells AI coding tools to read the installed Next.js guides before writing code. `next dev` maintains these instructions. |

## 3. Total lines of code

### Main total: 719 lines of app source code

This includes all the TypeScript (`.ts` and `.tsx`) and CSS files in `src/`, including comments
and blank lines. **Without blank lines, the total is 647.**

| Where it's used | Files | Lines |
|---|---:|---:|
| Browser | 4 | 379 |
| Server | 5 | 265 |
| Both | 3 | 75 |
| **Total app source code** | **12** | **719** |

Each file is counted once. The browser group includes the two components that also help create
the first HTML.

Here are the same 719 lines grouped by folder:

| Folder | Lines |
|---|---:|
| `src/app/`, including its subfolders | 88 |
| `src/components/` | 315 |
| `src/lib/` | 316 |
| **Total** | **719** |

### How the total changes if you count more files

| What's counted | Lines added | Running total |
|---|---:|---:|
| App source code | 719 | **719** |
| The five configuration files, not including `.env.local` | 136 | **855** |
| `README.md` and `AGENTS.md` | 45 | **900** |
| `next-env.d.ts` | 7 | **907** |
| `package-lock.json` | 6,792 | **7,699** |

`package-lock.json` makes up about 88% of the largest total. The 719-line total is a better
measure of the app's own code because it leaves out that generated file.

**None of these totals include:** `node_modules/`, `.next/`, `.env.local`,
`tsconfig.tsbuildinfo`, or images.

### How to check the main total

Run this from inside the `app/` folder that contains `package.json`:

```bash
find src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) -exec wc -l {} +
```

`find` selects the source files, and `wc -l` counts their lines. The last line should say
`719 total`. The number will change as the code changes.

## What v1 leaves out on purpose

The project's main `CLAUDE.md` lists some tools that aren't in `app/` yet. `specs/v1-spec.md`
explains that version 1 (v1) was planned this way:

- **Supabase (database and sign-in):** v1 has no database or accounts. Choices and suggestions
  stay in the browser's memory until the page is closed or reloaded, and this app's code doesn't
  save them to a database. The mood text and selected services are still sent through this app's
  server to Google's Gemini service.
- **Vitest (automated tests):** Decision 14 says v1 has no automated tests. The acceptance
  criteria are checked by hand in the running app instead. There's no `test` command in
  `package.json`, so `npm test` doesn't apply yet.
