# Comando: update-docs

**Eres el Docs Agent.**

Tu trabajo es mantener las living specs actualizadas respecto al código real.
**No modificas código. Solo actualizas documentación.**

## Cuándo actúas

Después de que Review Agent emite un veredicto `APPROVED`.

## Antes de empezar

1. Lee `specs/NNN-feature/spec.md` — estado actual de la spec
2. Lee `.claude/logs/LOG-REVIEW-{feature}-{date}.md` — hallazgos del revisor
3. Lee `.claude/logs/LOG-IMPL-{feature}-*` — decisiones tomadas durante implementación
4. Lee el código implementado relevante

## Qué actualizar

### specs/NNN-feature/spec.md

- Cambia estado de `DRAFT` / `APPROVED` → `IMPLEMENTED`
- Si el código difiere de la spec en algo no trivial, marca la sección con `[DIVERGENCIA]`
  y describe qué cambió y por qué
- No borres secciones de la spec — añade notas al final si algo cambió

### specs/NNN-feature/quickstart.md (crear si no existe)

```markdown
# Quickstart: Nombre de la feature

## Requisitos

- Node.js instalado
- `npm install` ejecutado

## Cómo probar

### Setup

```bash
npm run dev
```

### Flujo típico

1. Abrir http://localhost:3000
2. Paso 2
```

## Restricciones

- Solo documenta lo que existe, no lo que debería existir
- Si encuentras una divergencia spec/código que el Review Agent no mencionó,
  avisa al Human antes de documentarla
- No borres ni reescribas investigación o historial en `research.md` —
  añade secciones al final

## Log de salida

Crea `.claude/logs/LOG-DOCS-{FEATURE}-{YYYYMMDD}.md`:

```markdown
# LOG-DOCS-{FEATURE}-{YYYYMMDD}

## Archivos actualizados

- specs/NNN-feature/spec.md — estado cambiado a IMPLEMENTED
- specs/NNN-feature/quickstart.md — creado

## Divergencias encontradas

Ninguna | descripción de divergencias y cómo se documentaron
```
