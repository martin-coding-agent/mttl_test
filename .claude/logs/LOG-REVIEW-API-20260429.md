# LOG-REVIEW-API-20260429

## Veredicto

CHANGES NEEDED

## Checklist

### Corrección funcional

- [✓] GET /api/stats existe y devuelve los tres tipos
- [✓] GET /api/tests existe, filtra por ?type=, valida enum
- [✓] POST /api/attempts existe, crea intento, devuelve attempt_id
- [✓] PATCH /api/attempts/[id] distingue "guardar respuesta" de "completar" por body shape
- [✓] GET /api/attempts/[id] devuelve intento completo con preguntas
- [✓] Contratos request/response coinciden con specs/03-api.md
- [✗] PATCH save-answer: si el attempt no existe, `saveAnswer` no-ops silenciosamente y el route devuelve `{ ok: true }` — debería ser 404
- [✗] `question_index` y `answer` validados solo como `>= 0`, sin cota superior. La regla de seguridad requiere validar contra `[0, total_questions-1]` y `[0, options.length-1]` respectivamente.

### Arquitectura

- [✓] Route handlers no contienen lógica de negocio — todo delegado a lib/db.ts
- [✓] Ningún query SQL en route handlers
- [✓] Errores de DB capturados con try/catch y mapeados a 4xx

### Calidad

- [✓] Sin `any` injustificado — los casts son siempre post-validación
- [✓] Sin `console.log` de debug
- [✓] Nombrado correcto (kebab-case archivos, rutas correctas)
- [✓] Route handlers ≤ 80 líneas (el más largo tiene 75)

### Datos

- [✓] Sin escritura a JSON de tests
- [✓] Score nunca viene del cliente — `completeAttempt` lo calcula en lib/db.ts
- [✗] PATCH save-answer devuelve `{ ok: true }` aunque no se haya guardado nada (ver BLOCKER)

## Hallazgos

### BLOCKERS

- `app/api/attempts/[id]/route.ts:67-68` — La rama "save answer" llama `saveAnswer(attemptId, ...)` y siempre devuelve `{ ok: true }`. Si el attempt no existe, `saveAnswer` retorna silenciosamente (bug en lib/db.ts). El cliente interpreta esto como éxito. Fix conjunto: (1) hacer que `saveAnswer` lance error si attempt no existe (fix en lib/db.ts), (2) envolver la llamada en try/catch en el route handler y devolver 404.

### WARNINGS

- `app/api/attempts/[id]/route.ts:60-65` — `question_index` y `answer` solo se validan como `>= 0`. La regla de seguridad (`.claude/rules/security.md`) requiere validar `question_index` en `[0, total_questions - 1]` y `answer` en `[0, options.length - 1]`. Implica cargar el test para obtener los límites. En una app local el riesgo es bajo, pero la regla es explícita.

### SUGGESTIONS

- `app/api/attempts/route.ts:20` — `test_id` se valida como `typeof === 'string'` pero no como non-empty. Un `""` llegaría a la DB y fallaría en FK constraint (devuelve 404 correctamente). Validación temprana con `test_id.trim().length > 0` sería más explícita.
- `app/api/attempts/[id]/route.ts:51` — La respuesta de `completed: true` devuelve `{ ok: true, score, total }`. La spec dice solo `{ ok: true }`. El campo extra no rompe nada pero diverge del contrato documentado. Unificar o actualizar la spec.

## Cambios requeridos (priorizado)

1. [BLOCKER] Fix conjunto en `lib/db.ts:saveAnswer` + `app/api/attempts/[id]/route.ts` — ver LOG-REVIEW-DATA-LAYER-20260429 item 1.
2. [WARNING] `app/api/attempts/[id]/route.ts:60-65` — validar `question_index` y `answer` contra límites superiores cargando el test desde DB.
