# LOG-IMPL-TESTLIST-20260429

## Tarea

Feature 02 — Test List Page (`app/[type]/page.tsx`)

## Status

DONE

## Archivos creados

- `app/[type]/page.tsx` — Server Component que renderiza tabla de tests por tipo con status, best score, y acciones
- `components/StartButton.tsx` — Client Component para botones Start/Retry/Review (POST /api/attempts + navegación)

## Decisiones tomadas

- **Separación Server/Client**: La página principal es Server Component (fetch data con `getTests`). Los botones se extrajeron a `StartButton` como `'use client'` porque necesitan `useRouter` y `fetch` client-side.
- **`<Link>` vs `<a>`**: ESLint exige `next/link` para navegación interna — se usó `<Link href="/">`.
- **`POST /api/attempts` desde cliente**: El botón Start hace fetch POST al API route y navega con el `attempt_id` retornado. No se usó Server Actions por incompatibilidad de tipo con `form action` + `redirect`.

## Quality gates

- typecheck: PASS
- lint: PASS

## TODOs pendientes

- Ninguno

## Bloqueantes

Ninguno
