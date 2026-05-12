# Quickstart: Project Scaffold

## Requisitos

- Node.js v22+
- pnpm instalado
- `pnpm install` ejecutado

## Cómo probar

### Setup

```bash
pnpm run dev
```

### Verificar estructura

1. Abrir http://localhost:3000 — debe cargar la página placeholder
2. Confirmar que `lib/types.ts` existe con todos los tipos (`type`, no `interface`)
3. Confirmar que los directorios `app/`, `components/`, `lib/`, `tests/`, `db/` existen

### Quality gates

```bash
pnpm run typecheck   # tsc --noEmit → cero errores
pnpm run lint        # eslint → cero errores
```
