# Reglas de seguridad

Esta es una aplicación local sin autenticación ni red externa.
Los riesgos son limitados pero no inexistentes.

## Integridad de datos

- Los archivos JSON en `tests/` son **read-only** en runtime — ningún route handler escribe en ellos.
- La única escritura a disco ocurre en SQLite (`app.db`) via `lib/db.ts`.
- Validar que `test_id` y `attempt_id` existen antes de operar sobre ellos — devolver 404 si no.

## Input de usuario

- Todo `request.body` debe parsearse y validarse antes de usar.
- `question_index` debe ser un entero en rango `[0, total_questions - 1]`.
- `answer` debe ser un entero en rango `[0, options.length - 1]`.
- Nunca confiar en `score` o `total` del cliente — siempre calcularlos server-side.

## Path traversal

- El parámetro `[type]` en las rutas debe estar en la lista `['verbal', 'numerical', 'inductive']`.
  Si no coincide, devolver 400 antes de hacer cualquier operación de fichero.
- El parámetro `[testId]` debe coincidir con un test registrado en SQLite — no construir paths
  de fichero directamente desde el parámetro de URL.

## SQLite

- Usar parámetros preparados (`db.prepare('SELECT * FROM tests WHERE id = ?').get(id)`) —
  nunca interpolación de strings en queries SQL.

## Recursos estáticos

- No exponer el directorio `db/` ni el archivo `app.db` como estáticos.
- No exponer `.claude/`, `specs/`, ni archivos de configuración del proyecto.
