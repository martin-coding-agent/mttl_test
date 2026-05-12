# SPEC-005: Pages

## Estado

APPROVED

## Objetivo

Implementar las cuatro páginas React que componen la interfaz de usuario: Home, Test List, Test Runner y Results.

## Contexto

Capa de presentación. Se apoya en la API (SPEC-003) y los renderers (SPEC-004). Todas las páginas son rutas de Next.js App Router.

## Casos de uso

1. Como usuario, quiero ver las tres categorías de test en la Home y navegar a la que me interesa.
2. Como usuario, quiero ver todos los tests disponibles de un tipo, saber cuáles hice y con qué score.
3. Como usuario, quiero responder un test pregunta a pregunta con un timer visible, y que mis respuestas se guarden automáticamente.
4. Como usuario, quiero ver mi resultado final y revisar cada pregunta con la respuesta correcta.

## Páginas y rutas

| Página | Ruta | Referencia |
|--------|------|-----------|
| Home | `/` | `specs/features/01-home.md` |
| Test List | `/[type]` | `specs/features/02-test-list.md` |
| Test Runner | `/[type]/[testId]` | `specs/features/03-test-runner.md` |
| Results | `/[type]/[testId]/results` | `specs/features/05-results.md` |

## Reglas de negocio

### Home (`/`)

- Muestra tres cards: Inductive, Numerical, Verbal
- Cada card muestra: nombre, `X q · Ym`, tests completados/total, score medio
- Datos desde `GET /api/stats`
- Clic en card → navega a `/[type]`

### Test List (`/[type]`)

- `[type]` debe ser `verbal`, `numerical` o `inductive`. Si no coincide, Next.js devuelve 404 (usar `notFound()`)
- Lista todos los tests del tipo con columnas: nombre, estado (✓ Done / — New), mejor score, acciones
- [Start] / [Retry]: `POST /api/attempts` → navegar a `/[type]/[testId]?attempt=[id]`
- [Review]: navegar a `/[type]/[testId]/results?attempt=[id]`

### Test Runner (`/[type]/[testId]`)

- Requiere `?attempt=[id]` en la URL — si falta, redirigir a la test list
- Carga la pregunta actual desde el intento (el orden es el orden del array `questions` del JSON)
- Timer countdown: calcula tiempo restante como `time_limit - (now - started_at)`. Si ≤ 0 al cargar, auto-submit inmediato.
- Autosave: al seleccionar opción → `PATCH /api/attempts/[id]` con `{ question_index, answer }`
- Navegación: pills numeradas + Prev/Next. Pill rellena = respondida, vacía = sin responder.
- Submit manual: botón habilitado siempre. Confirmación si hay preguntas sin responder.
- Abandono: si el usuario navega fuera (browser back, clic en Home), mostrar `window.confirm("¿Abandonar este test? No se guardará en el historial.")`. Si confirma, navegar. El intento queda con `completed_at = NULL`.
- Timeout: llamar al mismo endpoint que submit manual (`PATCH` con `{ completed: true }`) y navegar a results automáticamente sin confirmación.
- Delegación de rendering: usar `<VerbalRenderer>`, `<NumericalRenderer>`, `<AbstractRenderer>` según `question.type`.

### Results (`/[type]/[testId]/results`)

- Requiere `?attempt=[id]`. Si el intento no tiene `completed_at`, redirigir a la test list (intento inválido).
- Muestra: score grande (`N / total`), porcentaje, barra de progreso, tiempo empleado
- Lista cada pregunta: índice, texto resumido, tu respuesta (letra), respuesta correcta (letra), ✓/✗, explicación si existe
- [Retry]: `POST /api/attempts` → navegar a test runner
- [← Volver]: navegar a `/[type]`

## Reglas de timer (detalle)

- El timer vive en estado del componente (`useState`) — no se persiste
- Al montar el componente, calcular `remaining = time_limit_seconds - elapsed` donde `elapsed = (Date.now() - new Date(started_at).getTime()) / 1000`
- Si `remaining <= 0` al montar: auto-submit sin mostrar timer
- Intervalo de `setInterval` cada segundo, decrementando `remaining`
- Al llegar a 0: llamar submit automáticamente (solo una vez — limpiar el interval)
- Al desmontar el componente: limpiar el interval con `clearInterval`

## Fuera de scope

- No hay edición de tests
- No hay exportación de resultados
- No hay comparación entre intentos
- No hay paginación en la test list

## Dependencias

- SPEC-002 debe estar IMPLEMENTED
- SPEC-003 debe estar IMPLEMENTED
- SPEC-004 debe estar IMPLEMENTED
