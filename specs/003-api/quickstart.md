# Quickstart: API Routes

## Requisitos

- Node.js v22+
- pnpm instalado
- `pnpm install` ejecutado
- SPEC-001 y SPEC-002 IMPLEMENTED

## Cómo probar

### Setup

```bash
pnpm run dev
```

### Endpoint: GET /api/stats

```bash
curl http://localhost:3000/api/stats
```

Respuesta: `{ "verbal": { "total": N, "completed": N, "avg_score": 0.75 }, "numerical": {...}, "inductive": {...} }`

### Endpoint: GET /api/tests

```bash
curl http://localhost:3000/api/tests
curl http://localhost:3000/api/tests?type=verbal
```

### Endpoint: POST /api/attempts

```bash
curl -X POST http://localhost:3000/api/attempts \
  -H 'Content-Type: application/json' \
  -d '{"test_id": "some-test-id"}'
```

Respuesta: `{"id": 1}` — el id del nuevo intento.

### Endpoint: PATCH /api/attempts/[id]

```bash
# Guardar respuesta
curl -X PATCH http://localhost:3000/api/attempts/1 \
  -H 'Content-Type: application/json' \
  -d '{"question_index": 0, "answer": 2}'

# Completar intento
curl -X PATCH http://localhost:3000/api/attempts/1 \
  -H 'Content-Type: application/json' \
  -d '{"completed": true}'
```

Validaciones:

| Input | Status | Respuesta |
|-------|--------|-----------|
| `question_index` negativo | 400 | `question_index must be a non-negative integer` |
| `answer` negativo | 400 | `answer must be a non-negative integer` |
| `question_index >= total` | 400 | `question_index or answer out of range` |
| `answer >= options.length` | 400 | `question_index or answer out of range` |
| attempt no existe | 404 | `Attempt not found` |

### Endpoint: GET /api/attempts/[id]

```bash
curl http://localhost:3000/api/attempts/1
```

Respuesta: `{ "attempt": { "id": 1, ... }, "questions": [...] }` — solo intentos completados. Retorna 404 si no existe o no está completado.
