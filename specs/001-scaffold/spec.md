# SPEC-001: Project Scaffold

## Estado

IMPLEMENTED

## Objetivo

Crear la estructura inicial del proyecto Next.js con todas las dependencias, directorios y archivos de configuración necesarios para que el resto de features se implementen sobre una base limpia.

## Contexto

Punto de partida del proyecto. Sin esta feature ninguna otra puede comenzar.

## Casos de uso

1. Como desarrollador, quiero ejecutar `npm run dev` y ver una página en localhost:3000 para verificar que el scaffold está correcto.

## Reglas de negocio

- Framework: Next.js 15, App Router, TypeScript strict, sin directorio `src/`
- Tailwind CSS configurado y funcional
- Dependencias instaladas: `better-sqlite3`, `@types/better-sqlite3`, `recharts`
- Estructura de directorios creada vacía: `app/`, `components/renderers/`, `components/ui/`, `lib/`, `tests/verbal/`, `tests/numerical/`, `tests/inductive/`, `db/`
- Los JSON de ejemplo de `specs/schemas/` copiados a sus directorios `tests/` correspondientes como punto de partida
- `lib/types.ts` creado con todos los tipos TypeScript de `specs/02-data-models.md`
- `tsconfig.json` con path alias `@/*` apuntando a la raíz

## Fuera de scope

- Ninguna lógica de negocio
- Ninguna conexión a SQLite
- Ninguna página funcional (la home puede ser un placeholder)

## Dependencias

- Ninguna
