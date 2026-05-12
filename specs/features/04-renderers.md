# Feature: Question Renderers

Three renderer components share the same prop interface:

```typescript
interface RendererProps {
  question: VerbalQuestion | NumericalQuestion | AbstractQuestion;
}
```

They render only the **stimulus** (context material above the question text). The question text and options are rendered by the test runner shell.

---

## VerbalRenderer

Displays `passage` as a styled text block. Long passages should scroll within a fixed-height container so the question and options remain visible.

```
┌─────────────────────────────────────────────┐
│  "The study found that employees who..."    │
│  "...however, a later analysis suggested..."│  ← scrollable
└─────────────────────────────────────────────┘
  Which conclusion can be drawn from the passage?
```

No external dependencies needed.

---

## NumericalRenderer

Renders one of three stimulus kinds based on `stimulus.kind`.

### `text`
Plain styled paragraph.

### `table`
HTML `<table>` with `headers` as `<th>` and `rows` as `<td>`. Support numeric alignment (right-align numbers, left-align strings).

```
        2020    2021    2022
Region A  120     134     141
Region B   87      92     110
```

### `chart`
Uses **Recharts**. Supported types:

| `chart_type` | Recharts component |
|---|---|
| `bar` | `<BarChart>` |
| `line` | `<LineChart>` |
| `pie` | `<PieChart>` |

Data comes from `stimulus.data: ChartDataPoint[]`. Multiple series are supported (one Recharts `<Bar>` / `<Line>` per key other than `label`).

---

## AbstractRenderer

Renders SVG-based figures for inductive reasoning questions. Handles both `matrix` and `sequence` formats.

### Layout: Matrix

```
┌───┬───┬───┐
│   │   │   │  ← row 0
├───┼───┼───┤
│   │   │   │  ← row 1
├───┼───┼───┤
│   │   │ ? │  ← row 2, blank_position
└───┴───┴───┘
```

The blank cell renders as a `?` placeholder.

### Layout: Sequence

```
[ fig1 ] [ fig2 ] [ fig3 ] [ fig4 ] [ ? ]
```

Linear horizontal strip. Blank item renders as `?`.

### Cell Rendering

Each cell is an SVG viewport. Elements within a cell are rendered in order (later elements drawn on top).

**ShapeElement → SVG mapping:**

| `shape` | SVG element |
|---|---|
| `circle` | `<circle>` |
| `square` | `<rect>` |
| `triangle` | `<polygon>` (right-angle) |
| `diamond` | `<polygon>` (rotated square) |
| `polygon` | `<polygon>` (N regular vertices, requires `sides`) |
| `cross` | two overlapping `<rect>` |
| `arrow` | `<polygon>` |
| `line` | `<line>` |

**Fill styles:**

| `fill` | SVG treatment |
|---|---|
| `solid` | `fill: currentColor` |
| `outline` | `fill: none; stroke: currentColor` |
| `hatched` | `fill: url(#hatch)` (define a `<pattern>` in `<defs>`) |
| `dotted` | `fill: url(#dots)` |

**Size** maps to a scale factor: `small=0.4`, `medium=0.65`, `large=0.9` of cell width.

**Rotation** is applied via SVG `transform="rotate(deg, cx, cy)"`.

**`position`**: desplaza el centro del shape dentro de la celda. Es una propiedad intrínseca del elemento — un "top-right-circle" es un concepto atómico, no un circle con posición aplicada encima. Sin `position`, el shape va centrado.

### Answer Options

Options are rendered identically to cells — same SVG component, same size. Displayed in a 2×N or 1×N grid below the matrix/sequence.

```
Options:
  (A) [svg]   (B) [svg]   (C) [svg]   (D) [svg]
```

Clicking an option selects it (highlights border); the test runner handles the actual selection state.
