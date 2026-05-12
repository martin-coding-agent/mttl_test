# AGENTS — apt_test

Constelación de agentes para el proceso Spec-Driven Development.
Proceso completo: `.claude/WORKFLOW.md`

---

## Agentes disponibles

| Agente | Comando | Rol |
|--------|---------|-----|
| Spec Agent | `/refine-spec` | Convierte `starter.md` en spec completa |
| Task Agent | `/plan-tasks` | Descompone spec aprobada en `tasks.md` |
| Implement Agent | `/implement` | Implementa una tarea de `tasks.md` |
| Review Agent | `/review` | Valida implementación contra spec |
| Docs Agent | `/update-docs` | Actualiza living specs tras APPROVED |
| CRDO | `/crdo` | Visión horizontal — riesgos y decisiones meta |
| Meta Agent | `/meta` | Audita coherencia del sistema de agentes |
| Generate JSONTest | `/generate-jsonTest` | Genera archivos JSON de tests (verbal, numerical, inductive) |
| Validate JSONTest | `/validate-jsonTest` | Valida calidad de contenido en JSON de tests |
| Agent Propagator | `/agent-propagator` | Documenta patrón para propagar commands como subagentes de opencode |

---

## Flujo estándar

```
starter.md → /refine-spec → spec.md (APPROVED por Human)
           → /plan-tasks  → tasks.md
           → /implement   → código + LOG-IMPL
           → /review      → LOG-REVIEW
           → /update-docs → spec.md (IMPLEMENTED) + quickstart.md
```

---

## Cuándo usar cada agente

**`/refine-spec`** — cuando tienes una idea nueva y quieres convertirla en spec antes de implementar.

**`/plan-tasks`** — cuando una spec está APPROVED y necesitas el desglose de tareas.

**`/implement`** — para implementar exactamente una tarea. Siempre especifica qué tarea: "implementa TASK-001-03".

**`/review`** — cuando todas las tareas de una feature están en DONE. Siempre especifica la feature: "revisa feature 001-scaffold".

**`/update-docs`** — inmediatamente después de un APPROVED del review.

**`/crdo`** — cuando hay una decisión difícil, un riesgo que no estás seguro de cómo manejar, o quieres una segunda opinión antes de decidir.

**`/meta`** — cuando sospechas que el proceso SDD o los comandos están desactualizados respecto a cómo realmente trabajas.

---

## Logs

Los logs de implementación y revisión se guardan en `.claude/logs/`.
Convención de nombres:

```
LOG-IMPL-{FEATURE}-{TASK-ID}-{YYYYMMDD}.md
LOG-REVIEW-{FEATURE}-{YYYYMMDD}.md
LOG-DOCS-{FEATURE}-{YYYYMMDD}.md
```

Ejemplos:
```
LOG-IMPL-SCAFFOLD-TASK001-20260429.md
LOG-REVIEW-SCAFFOLD-20260429.md
LOG-DOCS-SCAFFOLD-20260429.md
```
