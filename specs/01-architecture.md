# Architecture

## Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Framework | Next.js 15 (App Router) | Full-stack monolith, single process |
| UI | React + Tailwind CSS | Component-based, utility-first |
| Charts | Recharts | Lightweight, React-native |
| SVG rendering | Custom React components | Abstract reasoning shapes, no image files |
| Database | SQLite via `better-sqlite3` | Local, zero-config, fast |
| Test content | JSON files on disk | Human-editable, AI-generatable |

## Directory Layout

```
apt-test/
├── app/                        # Next.js App Router
│   ├── page.tsx                # Home — 3 test type cards
│   ├── [type]/
│   │   ├── page.tsx            # Test list for a type
│   │   └── [testId]/
│   │       ├── page.tsx        # Test runner
│   │       └── results/
│   │           └── page.tsx    # Results for an attempt
│   └── api/
│       ├── tests/route.ts      # GET /api/tests?type=verbal
│       ├── attempts/route.ts   # POST /api/attempts (start)
│       └── attempts/[id]/route.ts  # PATCH (answer), GET (results)
├── components/
│   ├── renderers/
│   │   ├── VerbalRenderer.tsx
│   │   ├── NumericalRenderer.tsx
│   │   └── AbstractRenderer.tsx
│   └── ui/                     # Shared UI primitives
├── lib/
│   ├── db.ts                   # SQLite connection + queries
│   └── tests.ts                # JSON file loader + parser
├── tests/                      # Test content (JSON files)
│   ├── verbal/
│   ├── numerical/
│   └── inductive/
└── db/
    └── schema.sql
```

## Data Flow

```
JSON files on disk
      │
      ▼
lib/tests.ts  (reads + validates JSON)
      │
      ▼
API routes  (Next.js route handlers)
      │
      ▼
React pages + renderer components
      │
      ▼
SQLite  (stores attempts + answers)
```

## Key Design Decisions

- **No image files for abstract reasoning**: shapes are described in JSON and rendered as SVG by `AbstractRenderer`. This makes tests portable, editable, and AI-generatable without image assets.
- **Test content is immutable at runtime**: JSON files are read-only from the app's perspective. Editing is done externally.
- **SQLite is the only stateful store**: all user progress, scores, and answers live in a single `app.db` file in the project root.
