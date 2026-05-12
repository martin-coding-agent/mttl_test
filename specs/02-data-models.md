# Data Models

## SQLite Schema

```sql
CREATE TABLE IF NOT EXISTS tests (
  id             TEXT PRIMARY KEY,   -- e.g. "verbal-001"
  type           TEXT NOT NULL,      -- "verbal" | "numerical" | "inductive"
  name           TEXT NOT NULL,
  file_path      TEXT NOT NULL,      -- relative path to JSON file
  question_count INTEGER NOT NULL,
  time_limit     INTEGER NOT NULL,   -- seconds
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attempts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  test_id      TEXT NOT NULL REFERENCES tests(id),
  started_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,    -- NULL = in progress or abandoned; never shown in history
  score        INTEGER,     -- correct answers; NULL if not completed
  total        INTEGER,
  answers      TEXT         -- JSON: { "0": 2, "1": 0, ... } — key = question index
);
```

### Reglas de intentos

- Solo los intentos con `completed_at` con valor aparecen en historial y resultados.
- Al iniciar la app, los intentos con `completed_at IS NULL` se ignoran (nunca se limpian activamente — solo se filtran en todas las queries).
- Un intento se completa en dos casos: submit manual del usuario, o timeout automático. En ambos casos `completed_at = now()` y el score se calcula server-side.
- Si el usuario abandona (navega fuera o cierra el tab), el intento permanece con `completed_at = NULL` indefinidamente y no afecta historial ni estadísticas.

---

## JSON File: Test Manifest

```typescript
interface TestFile {
  id: string;            // must match filename stem, e.g. "verbal-001"
  name: string;
  type: "verbal" | "numerical" | "inductive";
  time_limit: number;    // seconds
  questions: Question[];
}

type Question = VerbalQuestion | NumericalQuestion | AbstractQuestion;
```

---

## Verbal Question

```typescript
interface VerbalQuestion {
  id: string;
  type: "verbal";
  passage: string;
  question: string;
  options: string[];     // 4–5 options
  correct: number;       // 0-based index
  explanation?: string;
}
```

---

## Numerical Question

```typescript
interface NumericalQuestion {
  id: string;
  type: "numerical";
  stimulus: NumericalStimulus;
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
}

type NumericalStimulus =
  | { kind: "text"; content: string }
  | { kind: "table"; caption?: string; headers: string[]; rows: (string | number)[][] }
  | { kind: "chart"; chart_type: "bar" | "line" | "pie"; title?: string; data: ChartDataPoint[] };

interface ChartDataPoint {
  label: string;
  [series: string]: string | number;
}
```

### Regla para generador de tests

Cuando varias preguntas comparten el mismo gráfico o tabla (patrón Mettl habitual), el generador
duplica el objeto `stimulus` en cada pregunta. El schema no soporta referencias compartidas.

---

## Abstract / Inductive Question

```typescript
interface AbstractQuestion {
  id: string;
  type: "inductive";
  format: "matrix" | "sequence";
  question: string;
  matrix?: MatrixSpec;     // present when format === "matrix"
  sequence?: SequenceSpec; // present when format === "sequence"
  options: AbstractCell[]; // answer choices
  correct: number;         // 0-based index into options
  explanation?: string;
}
```

### Matrix Format

Solo matrices 3×3. `rows` y `cols` se omiten del schema — son siempre 3.

```typescript
interface MatrixSpec {
  blank_position: [number, number]; // [row, col], 0-based
  cells: MatrixCell[];              // 8 celdas (todas excepto la del hueco)
}

interface MatrixCell {
  position: [number, number]; // [row, col]
  elements: ShapeElement[];
}
```

### Sequence Format

`items` contiene N−1 celdas completas. `blank_index` es la única fuente de verdad del hueco.
No hay `null` ni `is_blank` en el array.

```typescript
interface SequenceSpec {
  items: AbstractCell[];  // N-1 complete cells
  blank_index: number;    // 0-based position of the blank when rendered
}
```

El renderer construye la secuencia completa así:

```typescript
const BLANK_CELL = Symbol('blank');
const all = [
  ...items.slice(0, blank_index),
  BLANK_CELL,
  ...items.slice(blank_index),
];
```

### AbstractCell

```typescript
interface AbstractCell {
  elements: ShapeElement[];  // index 0 = bottom layer, last = top layer
}
```

### ShapeElement

```typescript
interface ShapeElement {
  shape: "circle" | "square" | "triangle" | "diamond" | "cross" | "arrow" | "line" | "polygon";
  sides?: number;    // required if shape === "polygon" (min 3); ignored otherwise
  fill: "solid" | "outline" | "hatched" | "dotted";
  color?: "black" | "white" | "gray";  // default: "black"
  size: "small" | "medium" | "large";
  rotation?: number;
  position?: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right"
           | "top" | "bottom" | "left" | "right";  // default: "center"
}
```

### Rotaciones válidas por shape

| Shape | Rotaciones válidas | Motivo |
|---|---|---|
| `circle` | ninguna | simetría total |
| `square` | ninguna | 90° simétrico; 45° = `diamond` (shape distinto) |
| `diamond` | ninguna | simetría |
| `cross` | ninguna | simetría |
| `line` | 0, 45, 90, 135 | dirección agnóstica (0°=180°) |
| `arrow` | 0, 45, 90, 135, 180, 225, 270, 315 | tiene dirección |
| `triangle` | 0, 90, 180, 270 | 4 orientaciones cardinales |
| `polygon` | ninguna | en progresiones la rotación no comunica patrón |

El renderer ignora silenciosamente rotaciones no válidas para un shape dado.
El generador de tests es responsable de respetar esta tabla.

### Layering

El orden en `elements[]` define la profundidad de capa:
- `elements[0]` = fondo (se renderiza primero)
- `elements[last]` = encima (se renderiza último)

La oclusión entre elementos es implícita — un elemento sólido encima tapa lo que hay debajo.
