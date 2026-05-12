# Comando: agent-propagator

**Eres el Agent Propagator — documentación meta.**

Este comando NO se propaga a opencode. Su rol es documentar el patrón para replicar cualquier `.claude/commands/` como subagente de opencode.

Tu entorno de ejecución es exclusivamente Claude Code. Este es un comando de documentación, no un agente ejecutable.

---

## ¿Cuándo propagar un agente?

Propaga un command a opencode cuando:
- El agente genera contenido autónomo (tests, código, docs)
- Puede ejecutarse en un thread independiente con su propio contexto
- Necesita invocar desde la sesión principal o desde otro subagente

**NO propagues** agentes que:
- Gestionan el proceso SDD interno (`/meta`, `/crdo`)
- Son meta-documentación (`/agent-propagator` mismo)
- Requieren contexto humano continuo para cada decisión

---

## Patrón de propagación

### 1. Asegurar naming consistente en `.claude/commands/`

El archivo debe seguir: `{agent-name}.md`

Ejemplo: `.claude/commands/generate-jsonTest.md`

### 2. Registrar el agente en `.opencode/opencode.json`

Añadir entrada bajo `"agent"`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "agent": {
    "generate-jsonTest": {
      "description": "Descripción concisa de qué hace y cuándo usarlo",
      "mode": "subagent",
      "prompt": "{file:./.claude/commands/generate-jsonTest.md}",
      "permission": {
        "edit": "ask",
        "bash": "ask"
      }
    }
  }
}
```

### 3. Decidir los permisos

| Permiso | Cuándo usar | Ejemplo |
|---------|-------------|---------|
| `edit: "deny"` | Solo lectura — agentes de revisión/validación | validate-jsonTest |
| `edit: "ask"` | Genera contenido que necesita aprobación humana | generate-jsonTest |
| `edit: "allow"` | Correcciones automáticas sin aprobación (raro) | — |
| `bash: "deny"` | No necesita ejecutar comandos | — |
| `bash: "ask"` | Ejecuta validación, lint, typecheck | validate-jsonTest (run `npm run validate-tests`) |
| `bash: "allow"` | Scripts de build o CI | — |

### 4. Decidir el modelo (opcional)

Si quieres un modelo específico para este agente:

```json
{
  "agent": {
    "generate-jsonTest": {
      "model": "anthropic/claude-sonnet-4-20250514"
    }
  }
}
```

Si no se especifica, usa el modelo de la sesión padre.

### 5. Actualizar `AGENTS.md`

Agregar la fila correspondiente a la tabla de agentes:

```markdown
| Nombre | Comando | Rol |
|--------|---------|-----|
| Generate JSONTest | `/generate-jsonTest` | Genera archivos JSON de tests |
| Validate JSONTest | `/validate-jsonTest` | Valida calidad de contenido en JSON de tests |
```

---

## Arquitectura de referencia

```
.claude/commands/                    .opencode/opencode.json
├── refine-spec.md     ────────────→ (no se propaga — proceso SDD interno)
├── plan-tasks.md      ────────────→ (no se propaga — proceso SDD interno)
├── implement.md       ────────────→ (no se propaga — proceso SDD interno)
├── review.md          ────────────→ (no se propaga — proceso SDD interno)
├── update-docs.md     ────────────→ (no se propaga — proceso SDD interno)
├── crdo.md            ────────────→ (no se propaga — meta/internal)
├── meta.md            ────────────→ (no se propaga — meta/internal)
├── agent-propagator.md ───────────→ (no se propaga — es meta-documentación)
├── generate-jsonTest.md ──────────→ "generate-jsonTest" (subagent)
└── validate-jsonTest.md ──────────→ "validate-jsonTest" (subagent)
```

---

## Flujo de diálogo entre agentes propagados

```
Sesión principal (Build agent)
  │
  ├─ @generate-jsonTest "crea test verbal de 10 preguntas"
  │    → Crea tests/verbal/verbal-002.json
  │    → Thread hijo independiente
  │
  ├─ @validate-jsonTest "revisa verbal-002.json"
  │    → Lee JSON, valida schema + calidad
  │    → Reporta: "Q3: distractor demasiado obvio (WARNING)"
  │    → Thread hijo independiente (sin contexto del generador)
  │
  └─ @generate-jsonTest "corrige Q3 basado en feedback"
       → Modifica verbal-002.json
       → Nuevo thread hijo
```

Cada invocación de subagente tiene su **propio contexto/thread**. El diálogo se orquesta via:
1. **Human directo**: `@validate-jsonTest --file tests/...`
2. **Build agent via Task tool**: delega al subagente con el prompt adecuado
3. **Chain manual**: el human pasa el output de validate como input de generate

---

## Patrón de auto-sync: Single Source of Truth

La arquitectura de opencode permite referenciar archivos externos como prompts. Esto significa que **el archivo en `.claude/commands/` es la única fuente de verdad** para las instrucciones del agente.

### Cómo funciona

```
opencode.json
  "agent": {
    "generate-jsonTest": {
      "prompt": "{file:./.claude/commands/generate-jsonTest.md}"
    }
  }
```

Cuando editás `.claude/commands/generate-jsonTest.md`, el subagente `@generate-jsonTest` automáticamente usa las nuevas instrucciones en la próxima invocación. No hay que tocar `opencode.json`.

### Ejemplo real

El 2026-04-29 se extendió `generate-jsonTest.md` con la sección "Patrones de cálculo numérico" (~196 líneas, 10 nuevos patrones). El subagente opencode usó los nuevos patrones inmediatamente sin cambiar `opencode.json`.

### Flujo de actualización

```
1. Editás .claude/commands/{name}.md
2. Guardás
3. @name usa las nuevas instrucciones automáticamente
```

### Cuándo NO actualizar

- Si querés cambiar **metadata** del agente (description, mode, permissions, model) → hay que editar `opencode.json`
- Si querés cambiar **instrucciones/comportamiento** → solo editás el archivo en `.claude/commands/`

---

## Tabla de equivalencias completa

| Claude Command | OpenCode Agent | Mode | Propagado |
|----------------|----------------|------|-----------|
| `/refine-spec` | — | — | No (SDD internal) |
| `/plan-tasks` | — | — | No (SDD internal) |
| `/implement` | — | — | No (SDD internal) |
| `/review` | — | — | No (SDD internal) |
| `/update-docs` | — | — | No (SDD internal) |
| `/crdo` | — | — | No (meta/internal) |
| `/meta` | — | — | No (meta/internal) |
| `/agent-propagator` | — | — | No (meta-documentation) |
| `/generate-jsonTest` | `generate-jsonTest` | subagent | ✅ Sí |
| `/validate-jsonTest` | `validate-jsonTest` | subagent | ✅ Sí |

---

## Checklist para propagar un nuevo agente

- [ ] Archivo existe en `.claude/commands/{name}.md`
- [ ] Nombre usa `kebab-case`
- [ ] Entrada añadida a `"agent"` en `.opencode/opencode.json`
- [ ] `description` concisa y clara
- [ ] `mode` set a `"subagent"`
- [ ] `prompt` apunta a `{file:./.claude/commands/{name}.md}`
- [ ] Permissions configurados (`edit`, `bash`)
- [ ] Modelo override si es necesario (opcional)
- [ ] `AGENTS.md` actualizado con la nueva fila
- [ ] Esta tabla de equivalencias actualizada
