# Feature: Home Page

## Route
`/`

## Description

Landing page. Displays three cards, one per test type. Each card shows the type name, a brief description, and the user's aggregate stats (tests completed, average score).

## UI

```
┌─────────────────────────────────────────────────────┐
│           Aptitude Test Practice                    │
├──────────────┬──────────────┬───────────────────────┤
│  Inductive   │  Numerical   │       Verbal          │
│  Reasoning   │  Reasoning   │      Reasoning        │
│              │              │                       │
│  11 q · 16m  │  11 q · 22m  │     12 q · 22m        │
│              │              │                       │
│  3/5 done    │  1/3 done    │     0/4 done          │
│  avg 72%     │  avg 55%     │     —                 │
│              │              │                       │
│  [Practice]  │  [Practice]  │     [Practice]        │
└──────────────┴──────────────┴───────────────────────┘
```

## Data Requirements

- `GET /api/tests?type=inductive` — total test count
- `GET /api/tests?type=inductive&stats=true` — completed count + average score per type

These can be a single endpoint that returns all three types' stats at once.

## Behavior

- Clicking [Practice] navigates to `/[type]`
- Stats update automatically when an attempt is completed (no manual refresh needed — Next.js revalidation)
