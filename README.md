# Emily Staley: Systems Analysis and Design project

## Context

*Fill this in during Lab 3 and keep it current. Sprint reviews are read against it. Note what
changed and why when you revise it.*

- **My user:** The people who I am building this app for are people who are in groups and are figuring out what movie or tv show to watch.
- **Their problem:** Their problem is that it's hard for large groups to agree on a movie or tv show. It also takes a long time to scroll between all the platforms avalible and pick just one.
- **The system:** This system can go through all the platforms a certain group has access to, analyze a pargarph of what mood or genre they're in the mood for and give recommendations.
- **Working alone or in a pair:** I'm just working alone.

## Where the work lives

| What | Link |
|---|---|
| Live app | [estaley-systems.vercel.app](https://estaley-systems.vercel.app) |
| Requirements | [discovery/requirements.md](discovery/requirements.md) |
| v1 spec | [specs/v1-spec.md](specs/v1-spec.md) |
| Architecture diagram | [architecture/diagram.md](architecture/diagram.md) |
| Data model (ERD, schema, RLS policies) | [architecture/erd.md](architecture/erd.md), [schema.sql](architecture/schema.sql), [policies.sql](architecture/policies.sql) |
| AI feature spec and eval | [specs/ai-feature.md](specs/ai-feature.md), [specs/ai-eval.csv](specs/ai-eval.csv), [specs/ai-eval-results.md](specs/ai-eval-results.md) |
| Weather feature spec | [specs/weather.md](specs/weather.md) |
| Automated tests (run on every push) | [.github/workflows/test.yml](.github/workflows/test.yml) |
| Sprint 2 review | [sprints/sprint-2-review.md](sprints/sprint-2-review.md) |

## Folders

| Folder | What goes in it |
|---|---|
| `labs/` | One folder per lab: `lab-01/` to `lab-08/` |
| `sprints/` | Sprint plans and reviews, written by `/sprint-plan` and `/sprint-review` |
| `discovery/` | Interview notes (names removed) and `requirements.md` |
| `design/` | Flows, mockups, design decisions, usability test notes |
| `specs/` | User stories, feature specs, task lists, AI evals |
| `architecture/` | Architecture diagrams, ERD, SQL schema and policies |
| `app/` | The code for your system |
| `peer-review/` | Your peer code review of a classmate's system |
