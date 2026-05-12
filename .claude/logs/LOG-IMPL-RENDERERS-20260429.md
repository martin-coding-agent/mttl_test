# LOG-IMPL-RENDERERS-20260429

## Tarea

Feature 04 — Question Renderers (VerbalRenderer, NumericalRenderer, AbstractRenderer)

## Status

DONE

## Archivos creados

- `components/renderers/VerbalRenderer.tsx` — scrollable container con `passage` text
- `components/renderers/NumericalRenderer.tsx` — dispatch por `stimulus.kind`: text (p), table (HTML table con alignment numérico), chart (Recharts: BarChart, LineChart, PieChart)
- `components/renderers/AbstractRenderer.tsx` — SVG puro con matrix 3x3, sequence horizontal, shape elements (circle, square, triangle, diamond, polygon, cross, arrow, line), fills (solid, outline, hatched pattern, dotted pattern), position offsets, rotation, options grid con click handler opcional

## Decisiones tomadas

- **AbstractRenderer exporta options**: La spec dice que las options son parte del renderer. El componente las renderiza con `onSelect` opcional — el test runner decide si habilitar clicks.
- **`JSX.Element` → `React.ReactElement`**: TypeScript strict mode no tiene `JSX` namespace disponible globalmente. Se usa `React.ReactElement` para tipar arrays de elementos.
- **`FillKind` import eliminado**: No se usa directamente como type (se valida inline en `renderShapeElement`).
- **Size como fracción del cell**: `small=0.4, medium=0.65, large=0.9` del CELL_SIZE (80px), según la spec.
- **Position como offset**: `POSITION_OFFSET` mapea PositionKind a [offsetX, offsetY] como fracción del half-extent. Sin `position` → center (0, 0).
- **Patterns SVG en `<defs>`**: Hatched y dotted fills usan `<pattern>` con IDs únicos por celda/option para evitar colisiones.
- **Recharts chart colors**: Paleta de 6 colores que cicla para series múltiples.

## Quality gates

- typecheck: PASS
- lint: PASS

## TODOs pendientes

- Ninguno

## Bloqueantes

Ninguno
