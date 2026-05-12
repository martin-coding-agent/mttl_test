# Aptitude Test Practice App

Local web app for practising Mettl-style aptitude tests (Verbal, Numerical, Inductive Reasoning).

## Stack

- **Next.js 15** (App Router) — full-stack monolith
- **React + Tailwind CSS** — UI
- **Recharts** — charts for numerical questions
- **better-sqlite3** — local SQLite database
- **TypeScript** — strict mode

## Key Directories

| Path | Purpose |
|------|---------|
| `app/` | Next.js pages and API routes |
| `components/renderers/` | Question type renderers (Verbal, Numerical, Abstract) |
| `lib/` | DB connection, test file loader |
| `tests/` | Test content JSON files (source of truth for questions) |
| `db/` | SQLite schema and migrations |
| `specs/` | Project specification documents |

## Specs

Read these before implementing anything:

1. `specs/00-project-overview.md` — goals and non-goals
2. `specs/01-architecture.md` — stack and directory layout
3. `specs/02-data-models.md` — SQLite schema + JSON schemas for all question types
4. `specs/03-api.md` — all API routes
5. `specs/features/01-home.md` — home page
6. `specs/features/02-test-list.md` — test list per type
7. `specs/features/03-test-runner.md` — test runner with timer
8. `specs/features/04-renderers.md` — Verbal / Numerical / Abstract renderers
9. `specs/features/05-results.md` — results and review page
10. `specs/schemas/` — example JSON files for each test type

## Development Commands

```bash
npm run dev     # start dev server on localhost:3000
npm run build   # production build
npm run lint    # ESLint
```

## Important Rules

- Abstract reasoning questions are **never images** — they are SVG rendered from JSON `ShapeElement[]` descriptors.
- Test content JSON files are **read-only at runtime**. Never write to them from the app.
- The only writable store is SQLite (`app.db` in project root).
- Do not add authentication, remote sync, or user accounts.
