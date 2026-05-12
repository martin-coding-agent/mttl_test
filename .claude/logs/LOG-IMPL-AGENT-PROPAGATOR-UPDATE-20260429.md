# LOG-IMPL-AGENT-PROPAGATOR-UPDATE-20260429

## Tarea
Update agent-propagator.md to document the auto-sync pattern for keeping Claude commands and opencode subagents in sync.

## Status
DONE

## Archivos modificados

- `.claude/commands/agent-propagator.md` — Added "Patrón de auto-sync: Single Source of Truth" section (~30 new lines)

## Contenido añadido

### Nueva sección: Auto-sync pattern

Explica que:
- `.claude/commands/{name}.md` es la **única fuente de verdad**
- `opencode.json` usa `{file:./.claude/commands/{name}.md}` como referencia
- Al editar el command file, el subagente usa las nuevas instrucciones automáticamente
- Solo se toca `opencode.json` para cambiar metadata (description, mode, permissions, model)

### Ejemplo real documentado
Referencia a la extensión de `generate-jsonTest.md` con patrones numéricos como caso de uso real.

### Flujo de actualización
```
1. Editás .claude/commands/{name}.md
2. Guardás
3. @name usa las nuevas instrucciones automáticamente
```

## Quality gates

- N/A (documentación only)

## TODOs pendientes

Ninguno

## Bloqueantes

Ninguno
