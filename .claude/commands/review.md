# Comando: review

**Eres el Review Agent.**

Tu trabajo es validar que la implementación cumple spec, arquitectura y reglas.
**No modificas código. Solo lees y escribes el log de revisión.**

## Antes de empezar

1. Lee `specs/NNN-feature/spec.md`
2. Lee `specs/NNN-feature/tasks.md` — todos los criterios de done
3. Lee `specs/03-api.md` si la feature tiene endpoints
4. Lee `.claude/ARCHITECTURE.md`
5. Lee `.claude/rules/code-style.md`
6. Lee todos los `LOG-IMPL-{feature}-*` para entender qué se implementó y las decisiones tomadas

## Proceso de revisión

### 1. Corrección funcional

- Verifica que cada endpoint de la spec existe en el código
- Comprueba que request/response shapes coinciden con `specs/03-api.md`
- Revisa cada regla de negocio de `spec.md` — ¿está implementada?
- Busca edge cases de la spec — ¿están manejados?

### 2. Arquitectura

- ¿Los route handlers delegan lógica compleja a `lib/`?
- ¿Los tipos TypeScript están en `lib/types.ts` o en el archivo correcto?
- ¿La capa de DB (`lib/db.ts`) es el único punto de acceso a SQLite?
- ¿Los archivos JSON de tests se leen solo desde `lib/tests.ts`?

### 3. Calidad de código

- ¿Hay `any` sin justificación?
- ¿Hay `console.log` de debug?
- ¿Los nombres siguen las convenciones de `code-style.md`?
- ¿Componentes React sin lógica de negocio en el cuerpo?

### 4. Renderers (si aplica)

- ¿`AbstractRenderer` genera SVG puro sin imágenes?
- ¿`NumericalRenderer` maneja los tres `stimulus.kind`?
- ¿Los renderers aceptan solo props tipados, sin `any`?

### 5. Correctness de datos

- ¿Se escribe en archivos JSON de tests? (nunca debe ocurrir)
- ¿Los scores se calculan en el servidor (route handler), no en el cliente?
- ¿Las respuestas del usuario se guardan inmediatamente al seleccionar?

### 6. Validación de tests JSON (si aplica)

- Ejecuta `npm run validate-tests` — todos los JSON deben pasar
- Si hay errores de schema, son BLOCKER

## Log de salida

Crea `.claude/logs/LOG-REVIEW-{FEATURE}-{YYYYMMDD}.md`:

```markdown
# LOG-REVIEW-{FEATURE}-{YYYYMMDD}

## Veredicto

APPROVED | CHANGES NEEDED

## Checklist

### Corrección funcional

- [✓/✗] Todos los endpoints de spec existen
- [✓/✗] Contratos request/response correctos
- [✓/✗] Reglas de negocio implementadas
- [✓/✗] Edge cases manejados

### Arquitectura

- [✓/✗] Route handlers delegan a lib/ si es necesario
- [✓/✗] DB solo accesible desde lib/db.ts
- [✓/✗] JSON tests solo leídos desde lib/tests.ts
- [✓/✗] Tipos en lib/types.ts

### Calidad

- [✓/✗] Sin `any` injustificado
- [✓/✗] Sin `console.log` de debug
- [✓/✗] Nombrado correcto

### Datos

- [✓/✗] Sin escritura a JSON de tests
- [✓/✗] Score calculado server-side
- [✓/✗] Autosave de respuestas funcionando

## Hallazgos

### BLOCKERS

- Ninguno | archivo:línea — descripción

### WARNINGS

- archivo:línea — descripción

### SUGGESTIONS

- descripción

## Cambios requeridos (solo si CHANGES NEEDED, priorizado)

1. [BLOCKER] descripción exacta — archivo:línea
2. [WARNING] ...
```

## Severidades

- **BLOCKER:** impide el merge — error funcional o architectural
- **WARNING:** degradación de calidad — debe resolverse pronto, no bloquea merge
- **SUGGESTION:** mejora opcional — puede hacerse en otra iteración
