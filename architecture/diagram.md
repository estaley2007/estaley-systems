# Architecture Diagrams: Movie Night Picker

These diagrams are based on [code-base-analysis.md](code-base-analysis.md) and
[data-flow.md](data-flow.md). Some hosting details come from [the v1 spec](../specs/v1-spec.md).

**How to read them:**

- **Solid arrows** show how the app works today.
- **Dashed arrows** in the second diagram show what's planned for Lab 6.
- **L** means loading the page, **S** means getting suggestions, **G** means publishing code from
  GitHub, and **D** means using the planned database. Follow the numbers in order for each letter.
- Each request and its response has its own arrow. Some arrows show steps inside the app instead,
  such as one function calling another or updating React state.

These diagrams show requests that work. The error steps are in [data-flow.md](data-flow.md).

## 1. How it works today

```mermaid
flowchart TB
    subgraph browser["Browser: the user's device"]
        ui["MoviePicker.tsx<br/>Screens, clicks, and checks"]
        client["suggestionsClient.ts<br/>fetchSuggestions"]
        state[("React state<br/>Choices and suggestions<br/>Lost on reload or close")]
    end

    subgraph vercel["Vercel: hosts the app"]
        page["Next.js page and files<br/>layout.tsx, page.tsx, HTML, CSS, JavaScript"]
        route["route.ts<br/>POST /api/suggestions"]
        validate["suggestionRequest.ts<br/>validateSuggestionRequest"]
        gem["gemini.ts<br/>getGeminiSuggestions"]
        secret["Private server setting<br/>GEMINI_API_KEY"]
    end

    google["Google Gemini API<br/>External AI service"]
    github["GitHub<br/>Stores the app's code"]

    github -->|"G1: A push to main starts a new deployment"| vercel

    ui -->|"L1: Browser requests GET /"| page
    page -->|"L2: HTML response"| ui
    ui -->|"L3: Browser requests CSS, JavaScript, and icon"| page
    page -->|"L4: File responses"| ui

    ui -->|"S1: Save choices in temporary memory"| state
    state -->|"S2: Read choices after the click"| ui
    ui -->|"S3: Call fetchSuggestions"| client
    client -->|"S4: POST request with mood and services"| route
    route -->|"S5: Check the choices"| validate
    validate -->|"S6: Return valid choices"| route
    route -->|"S7: Ask for suggestions"| gem
    secret -->|"S8: Provide the API key on the server"| gem
    gem -->|"S9: HTTPS request with mood, services, and instructions"| google
    google -->|"S10: JSON response with suggestions"| gem
    gem -->|"S11: Return usable suggestions"| route
    route -->|"S12: JSON response with suggestions"| client
    client -->|"S13: Return checked suggestions"| ui
    ui -->|"S14: Save suggestions in temporary memory"| state
    state -->|"S15: Show the suggestions"| ui
```

**What to notice:**

- **There's no permanent storage for user data.** React state is the only place the app keeps
  choices and suggestions between steps. The server uses them only while handling a request.
- **The browser doesn't contact Gemini directly.** The server does, which keeps the API key out
  of the browser.
- **Suggestions are checked twice.** `getUsableSuggestions()` in `suggestions.ts` runs on the
  server before S11 and in the browser before S13. It isn't a separate box because both places
  use it.
- **GitHub doesn't handle user requests.** It stores the code. Pushing to `main` tells Vercel to
  publish an update. Google and GitHub are separate services, so they're outside the Vercel box.

When the app runs on your own computer, the Next.js development server replaces Vercel. The
private setting comes from `app/.env.local`.

## 2. Planned for Lab 6: add a Supabase database

**This hasn't been built yet. It's a proposed design.** Supabase is a service that provides a
**Postgres** database, which stores data in tables. The box called "New database code" stands for
one or more new files. Their names and the app's new features haven't been decided.

```mermaid
flowchart TB
    subgraph browser["Browser: the user's device"]
        ui["MoviePicker.tsx<br/>Screens, clicks, and checks"]
        client["suggestionsClient.ts<br/>fetchSuggestions"]
        state[("React state<br/>Choices and suggestions<br/>Lost on reload or close")]
    end

    subgraph vercel["Vercel: hosts the app"]
        page["Next.js page and files<br/>layout.tsx, page.tsx, HTML, CSS, JavaScript"]
        route["route.ts<br/>POST /api/suggestions"]
        validate["suggestionRequest.ts<br/>validateSuggestionRequest"]
        gem["gemini.ts<br/>getGeminiSuggestions"]
        secret["Private server setting<br/>GEMINI_API_KEY"]
        dbcode["PLANNED: New database code<br/>Checks requests and uses Supabase"]
        dbsecret["PLANNED: Supabase settings<br/>Project URL and key"]
    end

    subgraph supabase["PLANNED: Supabase external service"]
        db[("Postgres database<br/>Approved app data only<br/>No mood text under current rules")]
    end

    google["Google Gemini API<br/>External AI service"]
    github["GitHub<br/>Stores the app's code"]

    github -->|"G1: A push to main starts a new deployment"| vercel

    ui -->|"L1: Browser requests GET /"| page
    page -->|"L2: HTML response"| ui
    ui -->|"L3: Browser requests CSS, JavaScript, and icon"| page
    page -->|"L4: File responses"| ui

    ui -->|"S1: Save choices in temporary memory"| state
    state -->|"S2: Read choices after the click"| ui
    ui -->|"S3: Call fetchSuggestions"| client
    client -->|"S4: POST request with mood and services"| route
    route -->|"S5: Check the choices"| validate
    validate -->|"S6: Return valid choices"| route
    route -->|"S7: Ask for suggestions"| gem
    secret -->|"S8: Provide the API key on the server"| gem
    gem -->|"S9: HTTPS request with mood, services, and instructions"| google
    google -->|"S10: JSON response with suggestions"| gem
    gem -->|"S11: Return usable suggestions"| route
    route -->|"S12: JSON response with suggestions"| client
    client -->|"S13: Return checked suggestions"| ui
    ui -->|"S14: Save suggestions in temporary memory"| state
    state -->|"S15: Show the suggestions"| ui

    ui -.->|"D1: Request to save or read approved data"| dbcode
    dbsecret -.->|"D2: Provide connection settings on the server"| dbcode
    dbcode -.->|"D3: HTTPS request to save or read data"| db
    db -.->|"D4: Response with data or save result"| dbcode
    dbcode -.->|"D5: Response with data or save result"| ui

    classDef planned fill:#fff3cd,stroke:#8a4b2a,color:#2b2622,stroke-dasharray:5 5
    class dbcode,dbsecret,db planned
```

### What would change?

| Part | Today | Planned for Lab 6 |
|---|---|---|
| Page loading | Vercel provides the page and its files | Stays the same, unless the new feature needs saved data when the page opens |
| Suggestions | The server asks Gemini | Stays the same |
| React state | Keeps choices and suggestions temporarily | Still used for the open page |
| Permanent storage | None for user data | Supabase stores only the data chosen for the new feature |
| Private settings | Gemini API key | Adds the Supabase connection settings |

Data saved in Supabase wouldn't be erased by reloading the page or clearing the browser. **But
the app also needs a way to find the right data again.** If that depends on an ID saved in the
browser, clearing it could stop the user from finding their data, even though it's still in
Supabase.

### Decisions to make before building it

1. **What should the app save?** The current requirements and v1 decisions limit the choices:
   - **Mood text:** saving it would conflict with NFR-2, S2-AC3, and Decision 8. The diagram
     leaves it out.
   - **Selected services:** remembering them between visits would change Decision 13. The app
     would also need a way to recognize a returning user.
   - **Suggestions the user picks:** the app could save a title without the mood text or an
     account. This could help test whether people use the suggestions, but would need a new
     feature. A pick alone wouldn't prove that someone watched the title.
2. **Will users need accounts?** NFR-2 says the app doesn't require one, so this diagram doesn't
   include Supabase sign-in. Requiring sign-in for a user's saved data would mean reviewing that
   requirement. Optional sign-in is another choice.
3. **How will the app connect to Supabase?**
   - **Through this app's server (shown above):** this matches how the app uses Gemini and gives
     the server a place to check requests. It needs new server code.
   - **Directly from the browser:** this can need less server code, but relies on carefully
     written **Row Level Security (RLS)** rules. These are database rules that control which
     rows someone can read or change. In this version, D1 to D5 would be replaced by requests and
     responses between the browser and Supabase.
4. **Who can read or change the data?** Turn on RLS and write rules for the tables the app uses.
   A Supabase secret key, or the older `service_role` key, can bypass RLS. It must stay on the
   server and never use the `NEXT_PUBLIC_` prefix. If the server uses one of these keys, its code
   must also check what each user is allowed to do.

V1 was planned without a database. **Before building this feature, update the requirements and
specs with these decisions.** Once the database is built, keep `architecture/schema.sql` (its
tables) and `architecture/policies.sql` (its access rules) matched to the real database. Then
update these diagrams to show what was built.

## Checked against DevTools (deployed app)

On page load, Fetch/XHR showed 0 requests (25 page files only), so nothing contacts Gemini or a database on load. When I clicked Get 10 suggestions, exactly one request appeared: POST https://estaley-systems.vercel.app/api/suggestions, status 200 OK, Content-Type application/json, Server: Vercel. No request went directly from my browser to Google, which matches the diagram: browser → my server on Vercel → Gemini.

DevTools only shows requests from my browser. The code trace in data-flow.md supports the server side: loading the page doesn't call Gemini or a database, and the server contacts Gemini only after a suggestion request.
