# SPEC-002: Data Layer

## Estado

IMPLEMENTED

## Objetivo

Implementar la capa de datos: schema SQLite, conexión singleton, carga de tests desde disco y todas las queries que necesitan las API routes.

## Contexto

Las API routes (SPEC-003) no pueden implementarse sin esta capa. Es el único punto de acceso a SQLite y al contenido JSON de tests.

## Casos de uso

1. Como API route, quiero llamar `db.getTests('verbal')` y recibir la lista de tests con su mejor intento, para no duplicar lógica SQL en múltiples routes.
2. Como app al arrancar, quiero que los archivos JSON de `tests/` se sincronicen automáticamente con la tabla `tests` de SQLite, para que añadir un nuevo JSON sea suficiente para que aparezca en la app.

## Reglas de negocio

- `lib/db.ts` exporta una instancia singleton de `better-sqlite3`. La DB se crea en `app.db` en la raíz del proyecto. El schema se aplica automáticamente si las tablas no existen (CREATE IF NOT EXISTS).
- `lib/tests.ts` escanea `tests/{verbal,numerical,inductive}/` al arrancar, valida que cada archivo sea JSON parseable con `id` y `type` presentes, y hace upsert en la tabla `tests`. Archivos inválidos se loguean a stderr y se omiten.
- Solo los intentos con `completed_at IS NOT NULL` se devuelven en queries de historial/estadísticas.
- El score se calcula en `lib/db.ts` (no en la route handler): se compara `answers` contra los `correct` del JSON del test.
- Las queries usan always prepared statements — nunca interpolación de strings.

## Queries requeridas (contrato para SPEC-003)

```typescript
// lib/db.ts exports
getStats(): { verbal: TypeStats; numerical: TypeStats; inductive: TypeStats }
getTests(type?: string): TestWithBestAttempt[]
createAttempt(testId: string): number          // returns attempt id
saveAnswer(attemptId: number, questionIndex: number, answer: number): void
completeAttempt(attemptId: number, testId: string): { score: number; total: number }
getAttempt(attemptId: number): AttemptWithQuestions | null

interface TypeStats {
  total: number;
  completed: number;
  avg_score: number;  // 0–1, NaN si completed === 0
}

interface TestWithBestAttempt {
  id: string; name: string; type: string;
  question_count: number; time_limit: number;
  attempt_count: number;
  best_attempt: { id: number; score: number; total: number; completed_at: string } | null;
}

interface AttemptWithQuestions {
  attempt: { id: number; test_id: string; started_at: string; completed_at: string;
             score: number; total: number; answers: Record<string, number> };
  questions: Question[];  // full question objects from JSON
}
```

## Fuera de scope

- Ninguna lógica de presentación
- No hay watcher de filesystem en tiempo real — la sincronización ocurre solo al arrancar

## Dependencias

- SPEC-001 debe estar IMPLEMENTED

---

## Divergencias (post FIX-BRIEF-20260429)

### saveAnswer — discriminated union en lugar de void

La spec original declaraba `saveAnswer(): void`. La implementación real devuelve:

```typescript
saveAnswer(attemptId: number, questionIndex: number, answer: number): 'ok' | 'not_found' | 'out_of_range'
```

**Motivo:** evita silenciar intentos inexistentes. El route handler puede mapear cada resultado a un status HTTP apropiado (404, 400, 200). Mejora sobre la spec.

### completeAttempt — sin testId como parámetro

La spec original declaraba `completeAttempt(attemptId: number, testId: string)`. La implementación real es:

```typescript
completeAttempt(attemptId: number): { score: number; total: number }
```

**Motivo:** el testId se obtiene internamente desde la fila del attempt en SQLite. Elimina la necesidad de pasar testId desde el cliente, reduciendo superficie de ataque. Mejora sobre la spec.

### Tipos de datos — `type` en lugar de `interface`

Los bloques de código en la sección "Queries requeridas" usan `interface`. En el código real todos son `type` (conversión FIX-BRIEF GRUPO B1). La divergencia es puramente sintáctica — semánticamente equivalente.
