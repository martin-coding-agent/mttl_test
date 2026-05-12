# LOG-IMPL-API-20260429

## Tarea

SPEC-003: API Routes

## Status

DONE

## Archivos creados

- `app/api/stats/route.ts` — GET /api/stats
- `app/api/tests/route.ts` — GET /api/tests?type=
- `app/api/attempts/route.ts` — POST /api/attempts
- `app/api/attempts/[id]/route.ts` — GET + PATCH /api/attempts/[id]

## Archivos modificados

- `lib/db.ts` — `completeAttempt(attemptId)` ya no requiere `testId` como parámetro; lo lee internamente de la DB. Simplifica el route handler.

## Decisiones tomadas

- **`completeAttempt` sin `testId`**: el route handler solo tiene `attemptId`; hacer que la función resuelva el `test_id` internamente es más limpio que forzar al caller a hacer una query previa.
- **PATCH body distinction**: se distingue "guardar respuesta" de "completar" por la forma del body (`completed: true` vs `question_index + answer`). No se usa un query param ni un campo `action` — sigue el contrato de la spec.
- **`async params`**: Next.js 16 requiere `params: Promise<{id: string}>` en route handlers dinámicos. Usado correctamente con `await params`.
- **Errores con try/catch**: las funciones de `lib/db.ts` pueden lanzar si el recurso no existe. Se captura y se devuelve 404 apropiado.

## Quality gates

- typecheck: PASS
- lint: PASS
- build: PASS (todos los endpoints compilados como Dynamic)

## TODOs pendientes

- ninguno

## Bloqueantes

Ninguno
