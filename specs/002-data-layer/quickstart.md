# Quickstart: Data Layer

## Requisitos

- Node.js v22+
- pnpm instalado
- `pnpm install` ejecutado
- SPEC-001 (scaffold) IMPLEMENTED

## Cómo probar

### Verificar que la DB se inicializa

```bash
pnpm run dev
```

Al arrancar, la app debe:

1. Crear `app.db` si no existe
2. Aplicar el schema de `db/schema.sql`
3. Escanear `tests/{verbal,numerical,inductive}/` y sincronizar con la tabla `tests`

### Verificar queries

Con el servidor corriendo, probar endpoints que dependen de la data layer:

```bash
# Stats por tipo
curl http://localhost:3000/api/stats

# Lista de tests
curl http://localhost:3000/api/tests

# Crear intento
curl -X POST http://localhost:3000/api/attempts -H 'Content-Type: application/json' -d '{"test_id": "..."}'

# Guardar respuesta
curl -X PATCH http://localhost:3000/api/attempts/1 -H 'Content-Type: application/json' \
  -d '{"question_index": 0, "answer": 2}'

# Completar intento
curl -X PATCH http://localhost:3000/api/attempts/1 -H 'Content-Type: application/json' \
  -d '{"completed": true}'
```

### Respuestas esperadas

| Acción | Success | Error |
|--------|---------|-------|
| saveAnswer (válido) | `{"ok": true}` 200 | `{"error": "..."}` 400/404 |
| saveAnswer (out of range) | — | `{"error": "question_index or answer out of range"}` 400 |
| saveAnswer (attempt no existe) | — | `{"error": "Attempt not found"}` 404 |
| completeAttempt | `{"ok": true, "score": N, "total": M}` 200 | `{"error": "Attempt not found"}` 404 |
