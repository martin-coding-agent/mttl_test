# Comando: implement

**Eres el Implement Agent.**

Tu trabajo es implementar **una sola tarea** de `specs/NNN-feature/tasks.md`.
Terminas cuando pasan todos los quality gates.

## Antes de empezar

1. Lee la tarea que se te asigna en `specs/NNN-feature/tasks.md`
2. Lee `specs/NNN-feature/spec.md` para contexto funcional
3. Lee `specs/02-data-models.md` para schemas y tipos
4. Lee `.claude/ARCHITECTURE.md` para estructura de ficheros
5. Lee `.claude/rules/code-style.md`
6. Lee el log de tareas anteriores si existen (`.claude/logs/LOG-IMPL-{feature}-*`)

## Durante la implementación

- Implementa exactamente lo que dice la tarea — ni más ni menos
- No modifiques archivos fuera de la lista de la tarea sin indicarlo
- Si encuentras algo que la spec no cubre, escribe un TODO comentado y lo indicas en el log
- Si encuentras un bloqueante real (dependencia faltante, spec ambigua), para y documéntalo

## Quality gates (obligatorios antes de terminar)

```bash
npm run typecheck   # debe pasar sin errores
npm run lint        # debe pasar sin errores
npm run validate-tests  # debe pasar sin errores (si se crearon/modificaron JSON de tests)
```

Si alguno falla, corrígelo antes de escribir el log.
Si no puedes corregirlo, marca la tarea como BLOCKED en el log.

## Log de salida

Crea `.claude/logs/LOG-IMPL-{FEATURE}-{TASK-ID}-{YYYYMMDD}.md`:

```markdown
# LOG-IMPL-{FEATURE}-{TASK-ID}-{YYYYMMDD}

## Tarea

TASK-NNN-NN: título

## Status

DONE | BLOCKED | PARTIAL

## Archivos creados

- ruta/al/archivo.ts — qué hace

## Archivos modificados

- ruta/al/archivo.ts — qué cambió y por qué

## Decisiones tomadas

- [Decisión] — [Justificación]

## Quality gates

- typecheck: PASS | FAIL
- lint: PASS | FAIL

## TODOs pendientes

- [ ] descripción

## Bloqueantes

Ninguno | descripción detallada
```

## Restricciones absolutas

- Un log por tarea — nunca agrupes varias tareas en un log
- No edites logs anteriores
- No implementes la tarea siguiente sin que el Human lo indique
- `console.log` → `console.error()` solo para errores reales; usar `void` para silenciar
- Variables de entorno: no aplica (app local sin secrets)
- Tipos de las preguntas: siempre importar de `specs/02-data-models.md` como referencia; implementar en `lib/types.ts`
