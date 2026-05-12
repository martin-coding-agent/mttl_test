# Reglas de tests

## Alcance

Esta app es suficientemente simple para que el quality gate principal sean
`typecheck + lint`. Los tests automatizados son opcionales pero bienvenidos
para lógica compleja.

## Qué testear si se escriben tests

**Lógica de puntuación** (lib/db.ts — calcular score al completar):
- Score correcto con todas las respuestas correctas
- Score correcto con respuestas mixtas
- Score correcto con ninguna respuesta

**Loader de tests** (lib/tests.ts):
- JSON válido se parsea correctamente
- JSON inválido lanza error descriptivo
- Test con questions de los tres tipos se carga sin errores

**AbstractRenderer** (componente):
- Renderiza una matrix 3x3 con el número correcto de celdas SVG
- Renderiza una sequence con el elemento en blank_index como `?`
- Cada ShapeElement genera el elemento SVG correcto

## Framework si se usan tests

- **Vitest** + `@testing-library/react` para componentes
- **Vitest** para lógica pura (lib/)

```bash
npx vitest run          # una pasada, sin watch (CI / quality gate)
npx vitest              # watch mode (desarrollo)
```

## Reglas

- Cada test es independiente — no depende del estado de otro test
- No mockear SQLite en tests de integración — usar una DB en memoria (`:memory:`)
- Nombres descriptivos: `describe('calculateScore') → it('returns 0 when no answers given')`

## Quality gate mínimo por tarea

```bash
npm run typecheck   # obligatorio — cero errores
npm run lint        # obligatorio — cero errores
```

Tests automatizados: solo si la tarea los especifica en `tasks.md`.
