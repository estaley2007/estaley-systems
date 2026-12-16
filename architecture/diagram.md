# Architecture Diagrams: Movie Night Picker

These diagrams are based on [code-base-analysis.md](code-base-analysis.md) and
[data-flow.md](data-flow.md). Some hosting details come from [the v1 spec](../specs/v1-spec.md).

**How to read them:**

- **Solid arrows** show how the app works today.
- **Dashed arrows** in the second diagram show what was planned in Lab 6. Those parts are now built.
- **L** means loading the page, **S** means getting suggestions, **G** means publishing code from
  GitHub, **A** means the planned sign-in, and **D** means using the planned database. Follow the
  numbers in order for each letter.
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

## 2. Added in Lab 6: the Supabase database and sign-in

**Status (updated for Sprint 2):** this was drawn as the Lab 6 plan, and it is now built. The app
signs users in with Supabase Auth and saves their data in tables with Row Level Security (RLS) on.
The dashed boxes and arrows were the planned parts; they now exist. "New database code" became
`app/src/lib/savedData.ts` and `app/src/lib/supabaseClient.ts`. Supabase is a service that provides a
**Postgres** database, which stores data in tables. The box called "New database code" stands for
one or more new files, whose names haven't been decided. **Supabase Auth** is the part of Supabase
that handles accounts and sign-in.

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

    subgraph supabase["Supabase dev project: app not connected yet"]
        auth["Supabase Auth<br/>Accounts and sign-in"]
        db[("Postgres database<br/>user_services, searches with mood text, suggestions<br/>Users only see their own data")]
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

    ui -.->|"A1: Request to sign in"| auth
    auth -.->|"A2: Response with sign-in result"| ui

    ui -.->|"D1: Request to save or read the signed-in user's data"| dbcode
    dbsecret -.->|"D2: Provide connection settings on the server"| dbcode
    dbcode -.->|"D3: HTTPS request to save or read data"| db
    db -.->|"D4: Response with data or save result"| dbcode
    dbcode -.->|"D5: Response with data or save result"| ui

    classDef planned fill:#fff3cd,stroke:#8a4b2a,color:#2b2622,stroke-dasharray:5 5
    class dbcode,dbsecret,auth,db planned
```

### What would change?

| Part | Today | Planned for Lab 6 |
|---|---|---|
| Page loading | Vercel provides the page and its files | Vercel still provides them, but users must sign in before they see the services, and their saved services are pre-selected |
| Suggestions | The server asks Gemini | The server still asks Gemini; the search, any service changes, and the suggestions are also saved |
| Sign-in | None | Required, using Supabase Auth |
| React state | Keeps choices and suggestions temporarily | Still used for the open page |
| Permanent storage | None for user data | Supabase stores each user's services, searches (including mood text), and suggestions |
| Private settings | Gemini API key | Adds the Supabase connection settings |

Data saved in Supabase wouldn't be erased by reloading the page or clearing the browser. **Signing
in lets the app find the right data again.** Each saved row has a `user_id` for its owner. If
clearing the browser signs the user out, they can sign back in to the same account to get to their
data.

### Decisions made

1. **What the app saves:** each user's services, their searches (including mood text), and their
   suggestions, including which ones they pick (NFR-2, S2-AC3, and Decision 8). Typed text still
   can't go in application logs. Showing reasons and picking suggestions need new app features.
2. **Accounts:** users must sign in with Supabase Auth before they see the services (S1-AC1).
3. **Remembered services:** saved services are pre-selected on the next visit, and the user can
   change them. Changes are saved when the user submits a search (S1-AC5 and Decision 13). The
   database doesn't track which services were used for each search.
4. **Privacy notices:** the text box screen will say that text goes to Google's AI and that
   searches are saved (S2-AC6).
5. **Access:** each user can only see their own data (NFR-2). **Row Level Security (RLS)** rules,
   which control which rows each user can read or change, must enforce this. In every table, each
   signed-in user can select, insert, update, and delete only their own rows.

### Decisions still to make

1. **How will the app connect to Supabase?**
   - **Through this app's server (shown above for saved data):** this matches how the app uses
     Gemini and gives the server a place to check requests. It needs new server code.
   - **Directly from the browser:** this can need less server code, but relies on carefully
     written RLS rules. In this version, D1 to D5 would be replaced by requests and responses
     between the browser and Supabase.

   The diagram shows sign-in (A1 and A2) going straight to Supabase Auth, but it could also go
   through the server. With either choice, the app must use the signed-in user's identity when it
   saves or reads data.

   A Supabase secret key, or the older `service_role` key, can bypass RLS. It must stay on the
   server and never use the `NEXT_PUBLIC_` prefix. If the server uses one of these keys, its code
   must also check what each user is allowed to do.

The table design is in [erd.md](erd.md). The SQL to create the tables is in
[schema.sql](schema.sql), the RLS rules are in [policies.sql](policies.sql), and the table
permissions for signed-in users are in [grants.sql](grants.sql). **The RLS rules must be in place
and tested before the app saves real users' data.** Keep these three SQL files matched to the
database. [seed.sql](seed.sql) only adds fake test data, so it doesn't need to match. Once the app
is connected, update these diagrams to show what was built.

## Checked against DevTools (deployed app)

On page load, Fetch/XHR showed 0 requests (25 page files only), so nothing contacts Gemini or a database on load. When I clicked Get 10 suggestions, exactly one request appeared: POST https://estaley-systems.vercel.app/api/suggestions, status 200 OK, Content-Type application/json, Server: Vercel. No request went directly from my browser to Google, which matches the diagram: browser → my server on Vercel → Gemini.

DevTools only shows requests from my browser. The code trace in data-flow.md supports the server side: loading the page doesn't call Gemini or a database, and the server contacts Gemini only after a suggestion request.
