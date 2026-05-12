# SPEC-003: API Routes

## Estado

IMPLEMENTED

## Objetivo

Implementar los cinco route handlers de Next.js que exponen los datos de tests e intentos al frontend.

## Contexto

Capa delgada entre la data layer (SPEC-002) y las páginas React. No hay lógica de negocio en las routes — todo se delega a `lib/db.ts`.

## Casos de uso

1. Como página Home, quiero llamar a `/api/stats` y recibir estadísticas por tipo de test.
2. Como página Test List, quiero llamar a `/api/tests?type=verbal` y recibir tests con su mejor intento.
3. Como página Test Runner, quiero crear un intento, guardar respuestas y completar el test via API.
4. Como página Results, quiero llamar a `/api/attempts/[id]` y recibir el intento completo con las preguntas.

## Endpoints

Referencia completa: `specs/03-api.md`

| Method | Path | Acción |
|--------|------|--------|
| GET | `/api/stats` | Estadísticas por tipo (home page) |
| GET | `/api/tests` | Lista tests, opcionalmente filtrado por `?type=` |
| POST | `/api/attempts` | Crear nuevo intento |
| PATCH | `/api/attempts/[id]` | Guardar respuesta O completar intento |
| GET | `/api/attempts/[id]` | Leer intento completo con preguntas |

## Reglas de negocio

- Todas las routes devuelven `Content-Type: application/json`.
- `[type]` en query params debe ser uno de `verbal`, `numerical`, `inductive`. Si no, 400.
- `[id]` en path debe ser un entero parseable. Si no, 400.
- Si el recurso no existe, 404.
- El score **nunca** viene del cliente — `completeAttempt()` lo calcula en `lib/db.ts`.
- El PATCH distingue "guardar respuesta" de "completar" por la forma del body:
  - `{ question_index, answer }` → guardar respuesta
  - `{ completed: true }` → completar intento
- Validar que `question_index` sea entero ≥ 0 y `answer` sea entero ≥ 0.

## Fuera de scope

- No hay autenticación
- No hay rate limiting
- No hay paginación (la app tiene pocos tests)

## Dependencias

- SPEC-002 debe estar IMPLEMENTED

---

## Divergencias (post FIX-BRIEF-20260429)

### PATCH saveAnswer — validación de límites superiores

La spec original valida `question_index >= 0` y `answer >= 0`. La implementación añade también validación de límites superiores: `question_index < total_questions` y `answer < options.length`, retornando 400 cuando exceden. La validación se ejecuta en `lib/db.ts` (no solo en el route handler) como parte del discriminated union `'out_of_range'` devuelto por `saveAnswer`.
