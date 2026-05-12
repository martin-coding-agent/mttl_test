# WORKFLOW — Spec-Driven Development

## Principios

1. **La spec es el artefacto central.** El código debe reflejar la spec, no al revés.
2. **Living specs.** Las specs se actualizan después de implementar — nunca quedan desfasadas.
3. **Human como chief architect.** Claude propone, Human valida arquitectura y decisiones clave.
4. **Tareas pequeñas.** Cada sesión de agente cubre una tarea, no una feature entera.
5. **Quality gates.** `typecheck + lint` deben pasar antes de considerar una tarea done.

---

## Ciclo completo por feature

### Fase 1 — Definición

```
Human escribe specs/NNN-feature/starter.md
  │
  ▼
[Spec Agent] lee starter.md + ARCHITECTURE.md
  │  Hace preguntas aclaratorias si necesita
  │  Human responde
  │
  ▼
Genera:
  specs/NNN-feature/spec.md
  specs/NNN-feature/data-model.md
  specs/NNN-feature/plan.md
  specs/NNN-feature/research.md
  │
  ▼
Human revisa y aprueba (o pide cambios)
```

### Fase 2 — Planificación

```
[Task Agent] lee spec.md + plan.md
  │
  ▼
Genera specs/NNN-feature/tasks.md
  │
  ▼
Human revisa el desglose de tareas
```

### Fase 3 — Implementación

```
Por cada tarea en tasks.md:
  [Implement Agent] implementa
    │ npm run typecheck + lint
    └─► LOG-IMPL-{feature}-{task-id}-{date}.md
```

### Fase 4 — Revisión

```
[Review Agent] valida feature completa
  │ Lee: código + spec + logs de implementación
  │
  ├─ APPROVED
  │     │
  │     ▼
  │   [Docs Agent] actualiza living spec + quickstart
  │     └─► LOG-DOCS-{feature}-{date}.md
  │     Human hace merge
  │
  └─ CHANGES NEEDED
        │
        ▼
      LOG-REVIEW indica cambios prioritizados
      Vuelve a Fase 3 con contexto del log
```

---

## Estructura de specs/NNN-feature/

```
specs/
└── NNN-feature/               # NNN = número de orden, feature = kebab-case
    ├── starter.md             # Idea inicial del Human (input del Spec Agent)
    ├── spec.md                # Spec funcional — el documento maestro
    ├── plan.md                # Plan técnico (pasos, módulos, riesgos)
    ├── tasks.md               # Tareas para agentes (output del Task Agent)
    ├── data-model.md          # Schemas TypeScript + tablas SQLite
    ├── research.md            # Alternativas consideradas, decisiones descartadas
    └── quickstart.md          # Cómo probar la feature (lo crea Docs Agent)
```

Numeración: `001`, `002`, `003`...
Nombres de features: `scaffold`, `db-layer`, `api`, `home`, `test-list`, `test-runner`, `renderers`, `results`

---

## Formato de spec.md

```markdown
# SPEC-NNN: Nombre de la feature

## Estado

DRAFT | APPROVED | IMPLEMENTED | ARCHIVED

## Objetivo

Una frase clara de qué resuelve.

## Contexto

Por qué existe.

## Casos de uso

1. Como usuario, quiero [acción] para [beneficio]

## Reglas de negocio

- Regla 1
- Regla 2 (con edge cases explícitos)

## Fuera de scope

- Qué NO se implementa en esta iteración

## Dependencias

- SPEC-NNN-anterior debe estar IMPLEMENTED
```

---

## Formato de tasks.md

```markdown
# TASKS-NNN: Nombre de la feature

## TASK-NNN-01: Título

- Scope: backend | frontend | shared | infra
- Archivos a crear: lista
- Archivos a modificar: lista
- Descripción: qué hace exactamente
- Tests requeridos:
  - [ ] Test 1
  - [ ] Test 2
- Dependencias: ninguna | TASK-NNN-00
- Done cuando: criterio verificable
```

---

## Formato de LOG-IMPL

```markdown
# LOG-IMPL-{FEATURE}-{TASK-ID}-{YYYYMMDD}

## Tarea

TASK-NNN-NN: título

## Status

DONE | BLOCKED | PARTIAL

## Archivos creados

- app/api/tests/route.ts — endpoint GET /api/tests

## Archivos modificados

- lib/db.ts — añade query getTestStats()

## Decisiones tomadas

- [Decisión] — [Justificación]

## Quality gates

- typecheck: PASS | FAIL
- lint: PASS | FAIL

## TODOs

- [ ] Descripción

## Bloqueantes

Ninguno | Descripción del bloqueante
```

---

## Formato de LOG-REVIEW

```markdown
# LOG-REVIEW-{FEATURE}-{YYYYMMDD}

## Veredicto

APPROVED | CHANGES NEEDED

## Checklist

- [✓/✗] Todos los endpoints de la spec existen
- [✓/✗] Contratos request/response correctos
- [✓/✗] Reglas de negocio implementadas
- [✓/✗] Edge cases manejados
- [✓/✗] Sin any injustificado
- [✓/✗] Sin console.log
- [✓/✗] typecheck + lint pasan

## Hallazgos

### BLOCKERS

- Ninguno | descripción

### WARNINGS

- descripción

### SUGGESTIONS

- descripción

## Cambios requeridos (si CHANGES NEEDED)

1. [BLOCKER] Descripción exacta — archivo:línea
2. [WARNING] ...
```

---

## Búsqueda rápida de logs

```bash
# Estado de una feature
ls .claude/logs/ | grep RENDERER

# Último review
ls -t .claude/logs/LOG-REVIEW-*.md | head -1 | xargs cat

# Features aprobadas
grep -l "APPROVED" .claude/logs/LOG-REVIEW-*.md
```
