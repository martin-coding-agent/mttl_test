# Plan: SPEC-005 Pages

## Orden de implementación

Las páginas pueden implementarse independientemente entre sí una vez que la API está disponible. El orden recomendado es de menor a mayor complejidad:

1. **Home** (`app/page.tsx`) — solo fetch + 3 cards estáticas
2. **Test List** (`app/[type]/page.tsx`) — tabla con estado
3. **Results** (`app/[type]/[testId]/results/page.tsx`) — display de datos calculados
4. **Test Runner** (`app/[type]/[testId]/page.tsx`) — más complejo: timer + autosave + navegación + renderers

## Archivos a crear

```
app/page.tsx
app/[type]/page.tsx
app/[type]/[testId]/page.tsx
app/[type]/[testId]/results/page.tsx
app/layout.tsx                        # Layout raíz con Tailwind base styles
```

## Riesgos

### Timer en Next.js App Router
El timer requiere `useState` + `useEffect` + `setInterval`, que solo funcionan en Client Components.
Solución: `app/[type]/[testId]/page.tsx` debe ser `"use client"`, o extraer el timer a un componente `<TestRunner>` con `"use client"` y tener la page como Server Component que lo monta.

Recomendado: extraer `<TestRunner>` como componente cliente en `components/test-runner.tsx`.

### `window.confirm` para abandono
`window.confirm` es bloqueante y síncrono — funciona bien para este caso de uso en una app local.
No usar `beforeunload` para el cierre de tab — es poco fiable y no se puede personalizar el mensaje en navegadores modernos. El intento quedará simplemente con `completed_at = NULL`.

### Parámetros de URL (`?attempt=`)
En App Router, los query params se leen de `searchParams` (page) o `useSearchParams()` (client component).
Asegurarse de que el Test Runner lee `searchParams.attempt` y redirige a `notFound()` si falta.

## Estimación

- Home: baja complejidad ~30 min
- Test List: baja-media ~45 min
- Results: media ~45 min
- Test Runner: alta complejidad ~2h
