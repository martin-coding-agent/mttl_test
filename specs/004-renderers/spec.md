# SPEC-004: Question Renderers

## Estado

APPROVED

## Objetivo

Implementar los tres componentes React que renderizan el estímulo de cada tipo de pregunta: `VerbalRenderer`, `NumericalRenderer`, `AbstractRenderer`.

## Contexto

Los renderers son la parte más compleja e innovadora de la app. `AbstractRenderer` en particular convierte el schema JSON de `ShapeElement[]` en SVG puro — ninguna imagen en disco. Esta decisión hace los tests portables, editables y generables por IA.

## Casos de uso

1. Como Test Runner, quiero pasar una pregunta a un renderer y recibir el JSX del estímulo, sin necesidad de conocer el tipo internamente.
2. Como revisor de resultados, quiero ver el estímulo de cada pregunta junto a la respuesta correcta marcada.

## Reglas de negocio

### Interfaz común

Todos los renderers aceptan solo el objeto de pregunta tipado. Nunca `any`.

```typescript
<VerbalRenderer question={q as VerbalQuestion} />
<NumericalRenderer question={q as NumericalQuestion} />
<AbstractRenderer question={q as AbstractQuestion} />
```

Los renderers renderizan **solo el estímulo** (passage, tabla/gráfico, figura SVG).
El texto de la pregunta y las opciones son responsabilidad del Test Runner.

### VerbalRenderer

- Muestra `passage` en un bloque con scroll si es largo
- Altura máxima: suficiente para que la pregunta y opciones sean visibles sin scroll de página

### NumericalRenderer

- Condicional en `stimulus.kind`: `text` | `table` | `chart`
- `table`: HTML `<table>` con alineación numérica a la derecha, textual a la izquierda
- `chart`: componente Recharts apropiado para `chart_type`. Múltiples series soportadas (una `<Bar>` / `<Line>` por key de data excepto `label`). `"use client"` obligatorio.
- `text`: párrafo estilizado

### AbstractRenderer

- Maneja `format: "matrix"` y `format: "sequence"`
- **Matrix**: grid SVG 3×3. Celda en `blank_position` muestra "?". Las otras 8 celdas muestran sus elementos.
- **Sequence**: tira horizontal. Item en `blank_index` muestra "?". El resto muestran sus elementos.
- Opciones: grid de 4 celdas SVG debajo de la figura principal. Clicking una opción notifica al padre (prop `onSelect?: (index: number) => void`). La opción seleccionada tiene borde destacado (prop `selected?: number`).
- Cada celda es un `<svg viewBox="0 0 100 100">` con los elementos renderizados dentro.

#### ShapeElement → SVG mapping

| shape | SVG |
|---|---|
| `circle` | `<circle cx=50 cy=50 r={sizeR}>` |
| `square` | `<rect x y width height>` centrado |
| `triangle` | `<polygon>` rectángulo; rotation vía `transform` (válidas: 0°, 90°, 180°, 270°) |
| `diamond` | `<polygon>` cuadrado rotado 45° |
| `cross` | dos `<rect>` superpuestos |
| `arrow` | `<polygon>` con cabeza y cuerpo; rotation vía `transform` |
| `line` | `<line>` diagonal o recta; rotation vía `transform` |
| `polygon` | `<polygon>` con N vértices calculados a `sides` lados regulares |

#### Fill → SVG atributos

| fill | fill attr | stroke attr | pattern |
|---|---|---|---|
| `solid` | `currentColor` | none | — |
| `outline` | `none` | `currentColor` | — |
| `hatched` | `url(#hatch)` | `currentColor` | `<pattern>` en `<defs>` |
| `dotted` | `url(#dots)` | `currentColor` | `<pattern>` en `<defs>` |

#### Size → escala

| size | factor |
|---|---|
| `small` | 0.35 del ancho de celda |
| `medium` | 0.60 |
| `large` | 0.85 |

#### Position

`position` desplaza el centro del shape dentro de la celda (viewBox 100×100):

| position | cx, cy |
|---|---|
| `center` | 50, 50 |
| `top` | 50, 25 |
| `bottom` | 50, 75 |
| `left` | 25, 50 |
| `right` | 75, 50 |
| `top-left` | 25, 25 |
| `top-right` | 75, 25 |
| `bottom-left` | 25, 75 |
| `bottom-right` | 75, 75 |

#### Rotación

Aplicar `transform="rotate(deg, cx, cy)"` donde `cx,cy` es el centro del shape.
Las rotaciones válidas por shape están definidas en `specs/02-data-models.md`.
El renderer aplica la rotación sin validarla — la validación es responsabilidad del generador.

#### Layering

Renderizar `elements` en orden de array (index 0 primero). El último elemento queda encima.

## Fuera de scope

- No validar el JSON de entrada — asumir que es correcto (validado en `lib/tests.ts`)
- No animaciones
- No modo dark (la app es siempre light mode)

## Dependencias

- SPEC-001 debe estar IMPLEMENTED (`lib/types.ts` disponible)
