# LOG-IMPL-TESTRUNNER-20260429

## Tarea

Feature 03 — Test Runner (`/[type]/[testId]?attempt=[attemptId]`)

## Status

DONE

## Archivos creados

- `app/[type]/[testId]/page.tsx` — Server Component que valida attemptId, carga test info y delega al client component
- `components/TestRunner.tsx` — Client Component con timer countdown, navegación entre preguntas, autosave de respuestas, submit con confirmación
- `components/AbstractOptionsRenderer.tsx` — Componente para opciones de preguntas abstractas (SVG grid con selección)
- `components/renderers/abstract-helpers.tsx` — Helpers extraídos del AbstractRenderer (renderPatterns, renderShapeElement) para reuso en AbstractOptionsRenderer

## Archivos modificados

- `lib/db.ts` — añadido `getTestById()` helper y tipo `TestInfo`
- `components/renderers/AbstractRenderer.tsx` — eliminada la sección de options (ahora manejada por el test runner), refactorizado para usar helpers compartidos

## Decisiones tomadas

- **Server/Client split**: La page es Server Component (carga datos del test, valida attemptId). El TestRunner es `'use client'` (timer, estado local, fetch).
- **Timer con `useRef` para submit**: El timer effect usa `submitRef.current` para evitar circular dependency con `handleSubmit`. Los refs se actualizan cada render sin deps.
- **`selectedAnswer` como derivado**: Se eliminó el anti-pattern de `useEffect` con `setState`. El valor se deriva directamente de `answers[currentIndex] ?? null`.
- **AbstractRenderer sin options**: El spec dice que los options los maneja el test runner. Se extrajeron los helpers SVG a `abstract-helpers.tsx` para reuso.

## Quality gates

- typecheck: PASS
- lint: PASS

## TODOs pendientes

- Ninguno

## Bloqueantes

Ninguno
