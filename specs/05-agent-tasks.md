# Agent Implementation Tasks

Ordered list of self-contained tasks for implementation agents. Each task references the relevant spec sections.

---

## Task 1 — Project Scaffold

**Reads:** `01-architecture.md`

- `npx create-next-app@latest` with TypeScript, Tailwind, App Router, no src/
- Install deps: `better-sqlite3 @types/better-sqlite3 recharts`
- Create directory tree: `app/`, `components/renderers/`, `lib/`, `tests/verbal|numerical|inductive/`, `db/`
- Copy example JSON files from `specs/schemas/` into their respective `tests/` subdirectories

---

## Task 2 — Database Layer

**Reads:** `02-data-models.md`, `03-api.md`

- Create `db/schema.sql` with `tests` and `attempts` tables
- Create `lib/db.ts`: singleton `better-sqlite3` connection, runs schema on first connect
- Create `lib/tests.ts`: scans `tests/` directory, reads + validates JSON files, upserts metadata into `tests` table on startup

---

## Task 3 — API Routes

**Reads:** `03-api.md`

Implement all five endpoints:
- `GET /api/stats`
- `GET /api/tests`
- `POST /api/attempts`
- `PATCH /api/attempts/[id]`
- `GET /api/attempts/[id]`

---

## Task 4 — Home Page

**Reads:** `features/01-home.md`

- `app/page.tsx` — fetches `/api/stats`, renders three type cards
- Navigate to `/[type]` on click

---

## Task 5 — Test List Page

**Reads:** `features/02-test-list.md`

- `app/[type]/page.tsx` — fetches `/api/tests?type=[type]`, renders table
- Start/Retry: POST to `/api/attempts`, then navigate
- Review: navigate to results page

---

## Task 6 — VerbalRenderer

**Reads:** `features/04-renderers.md` (Verbal section), `02-data-models.md` (VerbalQuestion)

- `components/renderers/VerbalRenderer.tsx`
- Scrollable passage block + question text

---

## Task 7 — NumericalRenderer

**Reads:** `features/04-renderers.md` (Numerical section), `02-data-models.md` (NumericalQuestion)

- `components/renderers/NumericalRenderer.tsx`
- Handles `text`, `table`, `chart` stimulus kinds
- Uses Recharts for charts (bar, line, pie)

---

## Task 8 — AbstractRenderer

**Reads:** `features/04-renderers.md` (Abstract section), `02-data-models.md` (AbstractQuestion, ShapeElement)

- `components/renderers/AbstractRenderer.tsx`
- SVG cell renderer for all shapes and fill styles
- Matrix layout (NxM grid with blank cell)
- Sequence layout (horizontal strip with blank item)
- Options grid below the figure
- This is the most complex renderer — implement shapes incrementally, starting with circle, square, triangle

---

## Task 9 — Test Runner

**Reads:** `features/03-test-runner.md`

- `app/[type]/[testId]/page.tsx`
- Question navigation (pills + prev/next)
- Autosave answers via PATCH
- Countdown timer (client-side, recovers from page refresh via `started_at`)
- Auto-submit on timeout
- Confirmation dialog on submit with unanswered questions
- Delegates stimulus rendering to the three renderer components

---

## Task 10 — Results Page

**Reads:** `features/05-results.md`

- `app/[type]/[testId]/results/page.tsx`
- Score display with progress bar
- Per-question review: user answer vs correct, explanation
- Retry button, back to list button
