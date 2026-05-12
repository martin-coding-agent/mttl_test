# Research: SPEC-004 Renderers

## Alternativas consideradas para Abstract Reasoning

### A) Imágenes PNG/SVG pre-generadas

El proceso generador de tests produce imágenes y las almacena junto al JSON.

**Descartado porque:**
- Añade archivos binarios al proyecto
- Rompe la portabilidad (JSON + imágenes deben moverse juntos)
- El generador IA necesita producir imágenes, no solo texto — mucho más complejo
- Editar una imagen manualmente es imposible; editar JSON es trivial

### B) Canvas HTML

Renderizar en `<canvas>` con la Canvas 2D API.

**Descartado porque:**
- Canvas no es semántico ni accesible
- SVG es más declarativo, más fácil de debugear (se puede inspeccionar en DevTools)
- SVG escala sin pérdida a cualquier tamaño de pantalla

### C) SVG generado dinámicamente desde JSON (elegida)

Cada `ShapeElement` se traduce a elementos SVG en React.

**Ventajas:**
- Tests completamente portables — un solo archivo JSON
- Generador IA solo necesita producir texto (JSON)
- Edición manual trivial
- Inspección y debug en DevTools
- Escalado perfecto

**Riesgo mitigado:** complejidad del renderer para formas con muchos shapes.
Mitigación: implementar shapes de uno en uno, empezando por circle/square/triangle.

## Alternativas consideradas para Recharts

### Victory, Chart.js, D3

- **Victory**: API similar a Recharts, menos adopción
- **Chart.js**: no es React-native, requiere imperativo con `useRef`
- **D3**: potente pero innecesariamente complejo para bar/line/pie básicos

**Recharts elegido** por ser React-native, declarativo, y suficiente para los tres tipos de gráfico requeridos.

## Decisión: `"use client"` en renderers

- `VerbalRenderer`: puede ser Server Component (solo HTML/CSS)
- `NumericalRenderer`: debe ser Client Component (Recharts lo requiere). Usar directiva `"use client"` en el archivo.
- `AbstractRenderer`: SVG puro puede ser Server Component, pero si necesita interactividad (selección de opciones), debe ser Client Component. Solución: marcar como `"use client"` desde el inicio para simplicidad.
