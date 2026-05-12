# Plan: SPEC-001 Scaffold

## Pasos

1. `npx create-next-app@latest apt-test` — TypeScript, Tailwind, App Router, no src/, no turbopack
2. `npm install better-sqlite3 @types/better-sqlite3 recharts`
3. Crear directorios vacíos: `components/renderers/`, `components/ui/`, `lib/`, `tests/verbal/`, `tests/numerical/`, `tests/inductive/`, `db/`
4. Copiar `specs/schemas/verbal-test.example.json` → `tests/verbal/verbal-001.json`
5. Copiar `specs/schemas/numerical-test.example.json` → `tests/numerical/numerical-001.json`
6. Copiar `specs/schemas/inductive-test.example.json` → `tests/inductive/inductive-001.json`
7. Crear `lib/types.ts` con todos los tipos de `specs/02-data-models.md`
8. Verificar `npm run dev` arranca y `npm run typecheck` pasa

## Archivos a crear

- `lib/types.ts`
- `tests/verbal/verbal-001.json`
- `tests/numerical/numerical-001.json`
- `tests/inductive/inductive-001.json`
- `db/` (directorio vacío para schema.sql en siguiente feature)

## Riesgos

- `create-next-app` puede crear archivos de ejemplo que hay que limpiar (`app/page.tsx` placeholder, globals.css con estilos demo)
- `recharts` requiere `"use client"` en los componentes que lo usan — no es un problema en scaffold pero hay que tenerlo en mente

## Estimación

Baja complejidad. ~30 min.
