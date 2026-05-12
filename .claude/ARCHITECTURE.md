# apt_test — Arquitectura

Referencia completa: `specs/01-architecture.md`
Modelos de datos: `specs/02-data-models.md`
API: `specs/03-api.md`

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 15 (App Router) |
| UI | React + Tailwind CSS |
| Charts | Recharts |
| DB | SQLite via `better-sqlite3` |
| Lenguaje | TypeScript strict |

## Estructura de directorios

```
apt-test/
├── app/
│   ├── page.tsx                        # Home
│   ├── [type]/
│   │   ├── page.tsx                    # Test list
│   │   └── [testId]/
│   │       ├── page.tsx                # Test runner
│   │       └── results/page.tsx        # Results
│   └── api/
│       ├── tests/route.ts
│       ├── stats/route.ts
│       └── attempts/
│           ├── route.ts
│           └── [id]/route.ts
├── components/
│   ├── renderers/
│   │   ├── VerbalRenderer.tsx
│   │   ├── NumericalRenderer.tsx
│   │   └── AbstractRenderer.tsx
│   └── ui/
├── lib/
│   ├── db.ts                           # Singleton SQLite + queries
│   └── tests.ts                        # JSON file loader
├── tests/
│   ├── verbal/
│   ├── numerical/
│   └── inductive/
└── db/
    └── schema.sql
```

## Reglas de arquitectura

- **Sin imágenes para razonamiento abstracto** — SVG generado desde `ShapeElement[]` en JSON
- **Tests content es inmutable** — los JSON en `tests/` son read-only en runtime
- **SQLite es el único store mutable** — `app.db` en la raíz del proyecto
- **Next.js Route Handlers** para todos los endpoints — no hay servidor Express separado
- **Sin autenticación** — app local, un solo usuario implícito

## Patrón de capas (backend)

```
app/api/*/route.ts   →   lib/db.ts + lib/tests.ts
```

No hay controllers ni services separados — la app es suficientemente simple.
Si una route handler supera ~80 líneas, extraer lógica a `lib/`.

## Fuentes de verdad

- `tests/{type}/*.json` → contenido de preguntas (inmutable en runtime)
- `app.db` (SQLite) → intentos, respuestas, puntuaciones
- `specs/02-data-models.md` → schemas TypeScript que se usan en el código

## Quality gates por tarea

```bash
npm run typecheck   # cero errores TypeScript
npm run lint        # cero errores ESLint
npm run build       # build de producción pasa (opcional, para tareas grandes)
```
