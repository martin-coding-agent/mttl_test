# LOG-IMPL-DATA-LAYER-20260429

## Tarea

SPEC-002: Data Layer — db/schema.sql, lib/tests.ts, lib/db.ts

## Status

DONE

## Archivos creados

- `db/schema.sql` — tablas `tests` y `attempts` con índices
- `lib/tests.ts` — escáner de directorios tests/, cargador de JSON con cache en memoria
- `lib/db.ts` — singleton better-sqlite3, sincronización automática al init, todas las queries

## Archivos modificados

- `next.config.ts` — añadido `serverExternalPackages: ['better-sqlite3']` para evitar bundling del módulo nativo

## Decisiones tomadas

- **Separación `tests.ts` / `db.ts`**: `tests.ts` es puro FS (sin import de DB). `db.ts` importa de `tests.ts`. Evita dependencias circulares.
- **Singleton con global**: patrón `global.__aptDb` para sobrevivir hot-reload en Next.js dev sin acumular conexiones.
- **`syncTests()` en `initDb()`**: no hay hook de startup en Next.js App Router — la sincronización se dispara en la primera petición que toca la DB. Aceptable para app local.
- **Cache de archivos JSON**: `fileCache` en `lib/tests.ts` — los test files no cambian en runtime, así que se leen una sola vez por proceso.
- **Queries N+1 en `getTests()`**: deliberado. Con < 20 tests el impacto es cero y el código es más claro que un JOIN complejo.
- **`import 'server-only'`**: en ambos archivos de lib para garantizar que no se importen accidentalmente en client components.

## Quality gates

- typecheck: PASS
- lint: PASS

## TODOs pendientes

- ninguno

## Bloqueantes

Ninguno
