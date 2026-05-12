# TASKS-001: Project Scaffold

## TASK-001-01: Inicializar proyecto Next.js

- **Scope:** infra
- **Archivos a crear:**
  - (generados por create-next-app — ver descripción)
- **Archivos a modificar:**
  - `tsconfig.json` — verificar path alias `@/*`
  - `app/page.tsx` — reemplazar contenido demo por placeholder mínimo
  - `app/globals.css` — eliminar estilos demo de Tailwind, dejar solo las directivas base
- **Descripción:**
  Ejecutar `npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --no-turbopack --eslint` en el directorio raíz del proyecto (`.`). Aceptar todas las opciones por defecto salvo las indicadas. Una vez creado, limpiar el contenido demo:
  - `app/page.tsx` → reemplazar por un `<h1>apt_test</h1>` mínimo
  - `app/globals.css` → dejar solo `@tailwind base; @tailwind components; @tailwind utilities;`
  - Eliminar `public/` de iconos demo si existe
  Verificar que `tsconfig.json` incluye `"paths": { "@/*": ["./*"] }`.
- **Done cuando:** `npm run dev` arranca sin errores en localhost:3000 y `npm run typecheck` pasa.

---

## TASK-001-02: Instalar dependencias y crear estructura de directorios

- **Scope:** infra
- **Archivos a crear:**
  - `components/renderers/.gitkeep`
  - `components/ui/.gitkeep`
  - `lib/.gitkeep`
  - `tests/verbal/.gitkeep`
  - `tests/numerical/.gitkeep`
  - `tests/inductive/.gitkeep`
  - `db/.gitkeep`
- **Archivos a modificar:** ninguno
- **Descripción:**
  1. Instalar dependencias: `npm install better-sqlite3 recharts` y `npm install -D @types/better-sqlite3`
  2. Crear los directorios vacíos con `.gitkeep` para que git los rastree
  3. Copiar ejemplos de tests:
     - `specs/schemas/verbal-test.example.json` → `tests/verbal/verbal-001.json`
     - `specs/schemas/numerical-test.example.json` → `tests/numerical/numerical-001.json`
     - `specs/schemas/inductive-test.example.json` → `tests/inductive/inductive-001.json`
- **Done cuando:** `node -e "require('better-sqlite3')"` ejecuta sin error; los tres JSON existen en sus directorios.

<!-- paralelo con TASK-001-01 si create-next-app ya se ejecutó -->

---

## TASK-001-03: Crear lib/types.ts

- **Scope:** shared
- **Archivos a crear:**
  - `lib/types.ts`
- **Archivos a modificar:** ninguno
- **Descripción:**
  Transcribir todos los tipos TypeScript definidos en `specs/02-data-models.md` a `lib/types.ts`.
  El archivo debe exportar:
  - `TestFile`
  - `VerbalQuestion`
  - `NumericalQuestion`, `NumericalStimulus`, `ChartDataPoint`
  - `AbstractQuestion`
  - `MatrixSpec`, `MatrixCell`
  - `SequenceSpec`
  - `AbstractCell`
  - `ShapeElement`
  - `Question` (union type)
  
  Añadir también los tipos de respuesta de la API que se usarán en el frontend:
  - `TypeStats` (de `specs/002-data-layer/spec.md`)
  - `TestWithBestAttempt`
  - `AttemptWithQuestions`
  
  No hay lógica — solo tipos. El archivo debe compilar sin errores.
- **Done cuando:** `npm run typecheck` pasa con `lib/types.ts` presente.

<!-- paralelo con TASK-001-02 -->
