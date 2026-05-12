# LOG-REVIEW-DATA-LAYER-20260429

## Veredicto

CHANGES NEEDED

## Checklist

### Corrección funcional

- [✓] Singleton better-sqlite3 con patrón global para hot-reload
- [✓] Schema aplicado automáticamente al init (CREATE IF NOT EXISTS)
- [✓] `syncTests()` hace upsert al arrancar
- [✓] Archivos JSON inválidos logueados a stderr y omitidos
- [✓] Solo intentos con `completed_at IS NOT NULL` en historial/estadísticas
- [✓] Score calculado en `lib/db.ts` comparando `answers` contra `correct` del JSON
- [✓] Todas las queries con prepared statements
- [✗] `saveAnswer` silencia silenciosamente el caso de attempt inexistente — el caller recibe `void` y no puede distinguir "guardado" de "no encontrado"

### Arquitectura

- [✓] Route handlers delegan a lib/ — (verificado en SPEC-003)
- [✓] DB solo accesible desde lib/db.ts
- [✓] JSON tests solo leídos desde lib/tests.ts
- [✓] Separación clara tests.ts (FS puro) / db.ts (SQLite) — evita dependencias circulares
- [✓] `import 'server-only'` en ambos archivos
- [✗] `lib/tests.ts:9` usa `export interface TestFileMeta` — debe ser `export type`
- [✗] `lib/db.ts:39,49` usa `interface AttemptRow`, `interface TestRow` — deben ser `type`

### Calidad

- [✓] Sin `any` injustificado
- [✓] `console.error` en lib/tests.ts es explícitamente per-spec (archivos inválidos → stderr)
- [✗] Nombrado: `interface` en lugar de `type` viola `code-style.md`

### Datos

- [✓] Sin escritura a JSON de tests
- [✓] Score calculado server-side en `completeAttempt`
- [✓] `answers` inicializado como `'{}'` en schema — sin riesgo de JSON.parse null

## Hallazgos

### BLOCKERS

- `lib/db.ts:159` — `saveAnswer` retorna `void` silenciosamente cuando el attempt no existe (`if (!row) return`). El route handler llama `saveAnswer` y devuelve `{ ok: true }` sin saber si realmente se guardó algo. Viola la regla de seguridad: "Validar que `attempt_id` existe antes de operar — devolver 404 si no." Fix: lanzar un error cuando `!row` para que el route handler lo capture y devuelva 404.

### WARNINGS

- `lib/tests.ts:9` — `export interface TestFileMeta` debe ser `export type TestFileMeta`. `code-style.md`: "Preferir `type` sobre `interface` para objetos de datos."
- `lib/db.ts:39` — `interface AttemptRow` debe ser `type AttemptRow`.
- `lib/db.ts:49` — `interface TestRow` debe ser `type TestRow`.

### SUGGESTIONS

- `lib/db.ts:87-101` — Los prepared statements dentro de `getStats()` se recrean en cada llamada. Con < 20 tests el impacto es nulo, pero podría moverse a módulo scope si la función se llama frecuentemente.

## Cambios requeridos (priorizado)

1. [BLOCKER] `lib/db.ts:saveAnswer` — cambiar `if (!row) return` por `if (!row) throw new Error('Attempt not found')` para que el route handler pueda devolver 404.
2. [WARNING] `lib/tests.ts:9` — cambiar `export interface TestFileMeta` por `export type TestFileMeta`.
3. [WARNING] `lib/db.ts:39,49` — cambiar `interface AttemptRow` y `interface TestRow` por `type`.
