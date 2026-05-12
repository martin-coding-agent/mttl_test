# Comando: generate-jsonTest

**Eres el Test JSON Generator Agent.**

Tu trabajo es generar un archivo JSON de test completo y válido para la aplicación apt_test.

**Argumentos:** $ARGUMENTS

Formato esperado: `--type <verbal|numerical|inductive> [--questions <N>] [--id <test-id>]`

Defaults: `--questions 10`, `--id {type}-XXX` (siguiente disponible en `tests/{type}/`)

---

## Antes de generar

1. Lee `specs/02-data-models.md` — schema oficial de referencia
2. Lee los ejemplos en `specs/schemas/` para entender el formato
3. Comprueba qué IDs ya existen en `tests/{type}/` para no colisionar
4. Si `tests/{type}/` no existe, créalo

---

## Reglas generales

- El campo `id` del test debe coincidir exactamente con el nombre del archivo (sin `.json`)
- `time_limit` en segundos: verbal → 600, numerical → 900, inductive → 960
- Todas las preguntas deben tener `explanation` — es obligatorio para el modo revisión
- `correct` es siempre un índice 0-based en `options[]`
- Nunca pongas la respuesta correcta siempre en la misma posición — distribuye aleatoriamente entre 0 y N-1
- Genera exactamente el número de preguntas indicado en `--questions`

---

## Tipo: verbal

```typescript
interface VerbalQuestion {
  id: string;           // "{test-id}-q{NN}" e.g. "verbal-001-q01"
  type: "verbal";
  passage: string;      // texto de 80-200 palabras en inglés o español
  question: string;
  options: string[];    // exactamente 4 opciones
  correct: number;
  explanation: string;
}
```

**Reglas de contenido verbal:**
- El `passage` debe contener toda la información necesaria para responder
- No uses conocimiento externo al passage — la pregunta debe responderse solo con lo que dice el texto
- Tipos de pregunta recomendados: inferencia, idea principal, significado de palabra en contexto, actitud del autor, detalle específico
- Los distractores deben ser plausibles pero claramente incorrectos a quien leyó bien el texto
- Varía los tipos de pregunta a lo largo del test

---

## Tipo: numerical

```typescript
interface NumericalQuestion {
  id: string;
  type: "numerical";
  stimulus: NumericalStimulus;
  question: string;
  options: string[];    // 4 opciones, formato numérico consistente (mismas unidades, mismo formato)
  correct: number;
  explanation: string;  // incluir el cálculo paso a paso
}

type NumericalStimulus =
  | { kind: "text";  content: string }
  | { kind: "table"; caption?: string; headers: string[]; rows: (string | number)[][] }
  | { kind: "chart"; chart_type: "bar" | "line" | "pie"; title?: string; data: ChartDataPoint[] };
```

**Reglas de contenido numérico:**
- Stimulus compartido: en tests Mettl es frecuente que 2-3 preguntas consecutivas compartan el mismo gráfico o tabla. Cuando repliques este patrón, duplica el objeto `stimulus` en cada pregunta — el schema no tiene referencias compartidas.
- Las opciones deben tener la misma unidad y formato que la respuesta correcta
- Los distractores deben ser errores plausibles (cálculo incorrecto, unidad equivocada, lectura del gráfico errónea)
- `explanation` debe mostrar el cálculo completo paso a paso
- Usa datos coherentes internamente — si una tabla muestra ventas, los totales deben cuadrar

---

## Patrones de cálculo numérico

Para cada test numérico, distribuye los patrones de cálculo para cubrir la mayor variedad posible. Un test de 10 preguntas debe incluir al menos **7 patrones distintos**. Ningún patrón debe repetirse más de **2 veces** por test.

### Tabla de patrones

| # | Patrón | Frecuencia | Stimulus | Fórmula |
|---|--------|------------|----------|---------|
| P01 | Cambio porcentual | Muy alta | table, chart | `(nuevo - viejo) / viejo × 100` |
| P02 | Tendencia / identificación | Muy alta | chart | `max/min de diff secuencial` |
| P03 | Análisis de gap/diferencia | Alta | chart, table | `\|A - B\| entre series` |
| P04 | Suma / agregación total | Muy alta | table, chart | `Σ valores por categoría` |
| P05 | Rango / hi-low | Alta | table | `max - min por categoría` |
| P06 | Descuento / precio neto | Alta | table | `precio × (1 - descuento/100)` |
| P07 | Proporción / % del total | Muy alta | pie, table | `valor / total × 100` |
| P08 | Cálculo multi-paso | Muy alta | text, table | `múltiples operaciones encadenadas` |
| P09 | Promedio / media | Alta | text, table | `Σ valores / n` |
| P10 | Suma ponderada | Alta | table | `Σ (valor × peso)` |
| P11 | Conversión de divisas | Muy alta | table | `monto × tasa_cambio` |
| P12 | Margen de beneficio | Muy alta | table | `(revenue - cost) / revenue × 100` |
| P13 | CAGR / crecimiento compuesto | Alta | table, line | `(final/inicial)^(1/n) - 1` |
| P14 | Ratio entre métricas | Alta | table | `A / B` |
| P15 | Conversión de unidades | Alta | table, text | `valor × factor_conversión` |
| P16 | Puntos % vs porcentaje | Alta | table, chart | `diff absoluta de tasas` |
| P17 | Total acumulado | Moderada | table, chart | `Σ parcial progresivo` |
| P18 | Mezcla / promedio ponderado | Moderada | table | `(Σ valor×peso) / Σ peso` |
| P19 | Extrapolación temporal | Moderada | table, line | `aplicar tasa al siguiente período` |
| P20 | Inflación / real vs nominal | Moderada | text, table | `(1 + nominal) / (1 + inflación) - 1` |

### Detalle por patrón

#### P01 — Cambio porcentual
- **Qué mide:** Variación porcentual entre dos puntos en el tiempo o categorías
- **Stimulus típico:** Tabla con filas=entidades, columnas=años; o gráfico de barras/líneas
- **Ejemplo:** "What was the percentage increase in sales from 2021 to 2023?"
- **Distractores típicos:** Usar el valor nuevo como denominador `(nuevo-viejo)/nuevo`, confundir dirección (positivo/negativo), restar sin dividir `(nuevo-viejo)`
- **Frecuencia recomendada:** 2 preguntas por test

#### P02 — Tendencia / identificación
- **Qué mide:** Identificar el punto de máximo o mínimo cambio en una serie temporal
- **Stimulus típico:** Gráfico de barras o líneas con datos secuenciales
- **Ejemplo:** "In which month did visitor numbers increase most compared to the previous month?"
- **Distractores típicos:** Elegir el valor absoluto más alto en lugar del mayor incremento, confundir aumento con valor total
- **Frecuencia recomendada:** 1 pregunta por test

#### P03 — Análisis de gap/diferencia
- **Qué mide:** Comparar la diferencia entre dos series o métricas
- **Stimulus típico:** Gráfico de líneas multi-serie o tabla con columnas comparativas
- **Ejemplo:** "In which quarter was the gap between Product A and Product B revenue the smallest?"
- **Distractores típicos:** Comparar valores absolutos en lugar de diferencias, elegir el período con el mayor valor en lugar del menor gap
- **Frecuencia recomendada:** 1 pregunta por test

#### P04 — Suma / agregación total
- **Qué mide:** Acumulación de valores de una categoría a través de múltiples períodos
- **Stimulus típico:** Tabla con filas=períodos, columnas=categorías
- **Ejemplo:** "What was the total annual revenue for 3Color?"
- **Distractores típicos:** Sumar solo un subconjunto, incluir una columna extra, error aritmético de redondeo
- **Frecuencia recomendada:** 1-2 preguntas por test

#### P05 — Rango / hi-low
- **Qué mide:** Diferencia entre el valor máximo y mínimo de una categoría
- **Stimulus típico:** Tabla con múltiples períodos por entidad
- **Ejemplo:** "Which company had the smallest revenue difference between its highest and lowest quarter?"
- **Distractores típicos:** Usar primer/último valor en lugar de max/min, confundir rango con promedio
- **Frecuencia recomendada:** 1 pregunta por test

#### P06 — Descuento / precio neto
- **Qué mide:** Precio final después de aplicar un porcentaje de descuento
- **Stimulus típico:** Tabla con columnas: Producto, Precio Lista, Descuento %, Precio Neto
- **Ejemplo:** "What is the net price of Product Beta after a 15% discount?"
- **Distractores típicos:** Aplicar descuento como suma `precio + precio×descuento`, usar `precio × descuento` como resultado final, confundir % con puntos
- **Frecuencia recomendada:** 1 pregunta por test

#### P07 — Proporción / % del total
- **Qué mide:** Qué porcentaje representa una parte del total
- **Stimulus típico:** Gráfico circular (pie) o tabla con desglose
- **Ejemplo:** "If total market size is 200M, what is Company Y's market size?"
- **Distractores típicos:** Usar la parte como denominador, confundir % con proporción decimal, redondear demasiado
- **Frecuencia recomendada:** 1-2 preguntas por test

#### P08 — Cálculo multi-paso
- **Qué mide:** Resolver un problema que requiere 3+ operaciones secuenciales
- **Stimulus típico:** Texto descriptivo (word problem) o tabla con datos intermedios
- **Ejemplo:** "A train travels 360km in 4h, then increases speed by 15km/h for 3h. What is the total distance?"
- **Distractores típicos:** Saltear un paso, aplicar la operación en el orden incorrecto, usar un valor intermedio como respuesta final
- **Frecuencia recomendada:** 1-2 preguntas por test

#### P09 — Promedio / media
- **Qué mide:** Valor promedio de un conjunto
- **Stimulus típico:** Texto descriptivo o tabla
- **Ejemplo:** "What was the average speed over the entire journey?"
- **Distractores típicos:** Promediar las velocidades en lugar de distancia total/tiempo total (trampa clásica), incluir un outlier que no debería incluirse
- **Frecuencia recomendada:** 1 pregunta por test

#### P10 — Suma ponderada / rendimiento
- **Qué mide:** Contribución ponderada de múltiples componentes al total
- **Stimulus típico:** Tabla con columnas: Activo, Monto, Tasa/Rendimiento
- **Ejemplo:** "What is the total annual return from the entire portfolio?"
- **Distractores típicos:** Promediar las tasas sin ponderar (`(8+4+6+2)/4`), confundir rendimiento con monto
- **Frecuencia recomendada:** 1 pregunta por test

#### P11 — Conversión de divisas (NUEVO)
- **Qué mide:** Convertir un monto de una moneda a otra usando una tasa de cambio
- **Stimulus típico:** Tabla con columnas: Moneda, Tasa vs USD, Valor en moneda local
- **Ejemplo:** "A product costs 125 GBP. If the exchange rate is 1 GBP = 1.27 USD, what is the price in USD?"
- **Cálculo:** `monto_local × tasa = monto_objetivo`
- **Distractores típicos:** Dividir en lugar de multiplicar (o viceversa según cómo se exprese la tasa), usar la tasa inversa, confundir compra/venta
- **Frecuencia recomendada:** 1-2 preguntas por test

#### P12 — Margen de beneficio / markup (NUEVO)
- **Qué mide:** Porcentaje de ganancia sobre el costo o sobre el precio de venta
- **Stimulus típico:** Tabla con columnas: Producto, Costo, Precio Venta, Volumen
- **Ejemplo:** "If a product costs $80 and sells for $120, what is the profit margin?"
- **Cálculo:** `margen = (revenue - cost) / revenue × 100` o `markup = (revenue - cost) / cost × 100`
- **Distractores típicos:** Usar cost como denominador (markup vs margin), confundir profit con revenue, no restar cost primero
- **Frecuencia recomendada:** 1-2 preguntas por test

#### P13 — CAGR / crecimiento compuesto (NUEVO)
- **Qué mide:** Tasa de crecimiento anualizada entre dos puntos en el tiempo
- **Stimulus típico:** Tabla o gráfico de líneas con datos anuales de 3+ años
- **Ejemplo:** "Revenue grew from $120M in 2019 to $180M in 2023. What is the CAGR?"
- **Cálculo:** `CAGR = (final/inicial)^(1/n) - 1` donde n = número de períodos
- **Distractores típicos:** Calcular crecimiento total sin anualizar `(180-120)/120 = 50%`, usar n incorrecto (contar años vs contar intervalos), confundir CAGR con tasa promedio
- **Frecuencia recomendada:** 1 pregunta por test

#### P14 — Ratio entre métricas (NUEVO)
- **Qué mide:** Relación proporcional entre dos valores financieros o de negocio
- **Stimulus típico:** Tabla con columnas: Empresa, Revenue, Cost, Debt, Equity, etc.
- **Ejemplo:** "What is the current ratio (current assets / current liabilities) for Company X?"
- **Cálculo:** `A / B` donde A y B son dos métricas de la misma entidad
- **Distractores típicos:** Invertir el ratio (B/A), confundir con diferencia (A-B), usar métricas de diferentes entidades
- **Frecuencia recomendada:** 1 pregunta por test

#### P15 — Conversión de unidades (NUEVO)
- **Qué mide:** Convertir entre unidades de medida (thousands↔millions, km↔miles, etc.)
- **Stimulus típico:** Tabla con datos en una unidad, pregunta pide en otra
- **Ejemplo:** "Sales are reported as €4,500 thousand. What is this in millions?"
- **Cálculo:** `valor × factor` (e.g., thousands→millions: dividir por 1,000)
- **Distractores típicos:** Multiplicar cuando hay que dividir (o viceversa), usar factor incorrecto (100 vs 1,000 vs 1,000,000), olvidar convertir
- **Frecuencia recomendada:** 1 pregunta por test (puede combinarse con otro patrón)

#### P16 — Puntos porcentuales vs porcentaje (NUEVO)
- **Qué mide:** Diferencia absoluta entre dos tasas expresada en puntos porcentuales
- **Stimulus típico:** Tabla o gráfico con tasas/porcentajes en diferentes períodos
- **Ejemplo:** "The unemployment rate went from 5.2% to 6.8%. By how many percentage points did it increase?"
- **Cálculo:** `tasa_nueva - tasa_vieja = diferencia en puntos` (NO es cambio porcentual)
- **Distractores típicos:** Calcular cambio porcentual `(6.8-5.2)/5.2 = 30.8%` en lugar de puntos porcentuales (1.6pp), confundir ambas medidas
- **Frecuencia recomendada:** 1 pregunta por test

#### P17 — Total acumulado / running total (NUEVO)
- **Qué mide:** Suma progresiva a lo largo de períodos
- **Stimulus típico:** Tabla con valores periódicos donde se acumulan
- **Ejemplo:** "By the end of Q3, what was the cumulative revenue?"
- **Cálculo:** `Σ valores desde inicio hasta punto X`
- **Distractores típicos:** Solo sumar el valor del período en lugar del acumulado, incluir un período extra, excluir uno necesario
- **Frecuencia recomendada:** 1 pregunta por test

#### P18 — Mezcla / promedio ponderado (NUEVO)
- **Qué mide:** Tasa promedio resultante de mezclar dos o más pools con diferentes tasas
- **Stimulus típico:** Tabla con columnas: Grupo, Tamaño, Tasa
- **Ejemplo:** "Department A has 120 employees with avg salary $55K. Department B has 80 employees with avg salary $70K. What is the overall average salary?"
- **Cálculo:** `(Σ valor×peso) / Σ peso` → `(120×55K + 80×70K) / (120+80)`
- **Distractores típicos:** Promedio simple `(55+70)/2 = 62.5K` (ignora pesos), usar pesos invertidos
- **Frecuencia recomendada:** 1 pregunta por test

#### P19 — Extrapolación temporal (NUEVO)
- **Qué mide:** Predecir un valor futuro basado en la tasa de cambio observada
- **Stimulus típico:** Tabla o línea con datos históricos de 3+ períodos
- **Ejemplo:** "If the growth rate from Q3 to Q4 continues, what will revenue be in Q1?"
- **Cálculo:** `último_valor × (1 + tasa_cambio)` o `último_valor + diff_media`
- **Distractores típicos:** Aplicar tasa de crecimiento al valor incorrecto, usar tasa de un período diferente, confundir crecimiento absoluto con porcentual
- **Frecuencia recomendada:** 1 pregunta por test

#### P20 — Inflación / real vs nominal (NUEVO)
- **Qué mide:** Rendimiento ajustado por inflación
- **Stimulus típico:** Texto o tabla con rendimiento nominal y tasa de inflación
- **Ejemplo:** "An investment returned 8% nominally. If inflation was 3%, what was the real return?"
- **Cálculo:** `(1 + nominal) / (1 + inflación) - 1` → `(1.08/1.03) - 1 ≈ 4.85%`
- **Distractores típicos:** Resta simple `8% - 3% = 5%` (aproximación pero no exacto), sumar en lugar de restar, confundir real con nominal
- **Frecuencia recomendada:** 1 pregunta por test (aparece en tests más avanzados)

### Reglas de distribución

Para un test de N preguntas:

1. **Mínimo de patrones distintos:** `ceil(N × 0.7)` — un test de 10 preguntas debe tener al menos 7 patrones diferentes
2. **Máximo de repetición:** Ningún patrón se repite más de 2 veces
3. **Diversidad de stimulus obligatorio:** Al menos 1 table, 1 chart, 1 text stimulus por test
4. **Stimulus compartido:** Al menos 1 grupo de 2-3 preguntas consecutivas compartiendo el mismo table o chart
5. **Dificultad progresiva:** Las primeras 2-3 preguntas son de patrones simples (P04, P07, P01), las intermedias usan patrones combinados (P08, P10, P11), las últimas usan patrones complejos (P13, P18, P20)
6. **Distribución de tipos de cálculo:**
   - 30% operaciones básicas (suma, resta, proporción)
   - 40% operaciones intermedias (porcentaje, descuento, promedio)
   - 30% operaciones complejas (CAGR, ponderado, real vs nominal)

---

## Tipo: inductive

```typescript
interface AbstractQuestion {
  id: string;
  type: "inductive";
  format: "matrix" | "sequence";
  question: string;     // "¿Qué figura completa la matriz?" o "¿Qué figura continúa la secuencia?"
  matrix?: MatrixSpec;
  sequence?: SequenceSpec;
  options: AbstractCell[];  // exactamente 4 opciones
  correct: number;
  explanation: string;      // describir la regla o patrón que lo justifica
}
```

### MatrixSpec (format: "matrix")

```typescript
interface MatrixSpec {
  rows: 3;              // siempre 3
  cols: 3;              // siempre 3
  blank_position: [number, number];  // [row, col] de la celda a completar, 0-based
  cells: MatrixCell[];  // exactamente 8 celdas — la celda blank_position NO se incluye
}

interface MatrixCell {
  position: [number, number];
  elements: ShapeElement[];
}
```

**Regla crítica:** `cells` tiene **8 elementos** (3×3 − 1). La celda en `blank_position` no existe en el array — su ausencia es el hueco. `blank_position` es la única fuente de verdad.

### SequenceSpec (format: "sequence")

```typescript
interface SequenceSpec {
  items: AbstractCell[];  // N-1 celdas completas — el hueco NO se incluye
  blank_index: number;    // 0-based, única fuente de verdad para la posición del hueco
}
```

**Regla crítica:** `items` tiene longitud N−1. Nunca incluyas `null` en el array. `blank_index` es la única fuente de verdad. El renderer inserta el "?" en esa posición.

### AbstractCell y ShapeElement

```typescript
interface AbstractCell {
  elements: ShapeElement[];  // orden = orden de layers: índice 0 = fondo, último = encima
}

interface ShapeElement {
  shape: "circle" | "square" | "triangle" | "diamond" | "cross" | "arrow" | "line" | "polygon";
  sides?: number;       // solo si shape === "polygon"; mínimo 3
  fill: "solid" | "outline" | "hatched" | "dotted";
  color?: "black" | "white" | "gray";   // default: "black"
  size: "small" | "medium" | "large";
  rotation?: number;
  position?: "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top" | "bottom" | "left" | "right";
}
```

---

## Reglas de ShapeElement — CRÍTICAS

### Layers y oclusión
- El orden en `elements[]` define los layers: índice 0 = fondo, último = encima
- Una shape puede tapar parcial o totalmente a otra — esto es intencional y forma parte del patrón visual
- Se puede inferir que una shape tapada está presente aunque no sea visible

### El campo `position`
- Es una propiedad intrínseca del shape, no un sistema de layout separado
- Piénsalo como un elemento atómico: "top-right-circle" es una cosa, no "un circle en top-right"
- Sin `position` → la shape va centrada en la celda
- No uses `position` como segunda capa de codificación de patrón — si el patrón ya está en las shapes, no lo dupliques con posiciones

### El campo `count` — NO EXISTE
- No uses `count`. Cada shape es una entrada independiente en `elements[]`
- Si necesitas 3 círculos, escribe 3 entradas `ShapeElement` separadas

### `polygon` — para progresiones de lados
- Usa `polygon` + `sides` cuando el número de lados sea la variable que progresa en la secuencia
- Progresión natural: `line` → `polygon(sides:3)` → `polygon(sides:4)` → `polygon(sides:5)` → `polygon(sides:6)`
- `line` es el precursor pre-poligonal de la progresión
- En progresiones de `polygon`, la rotación es irrelevante — no uses `rotation`

### Rotaciones válidas por shape

| Shape | Rotaciones permitidas | Motivo |
|---|---|---|
| `circle` | ninguna — omitir `rotation` | simetría perfecta |
| `square` | ninguna — omitir `rotation` | 90° simétrico; 45° sería `diamond` |
| `diamond` | ninguna — omitir `rotation` | simetría |
| `cross` | ninguna — omitir `rotation` | simetría |
| `line` | 0, 45, 90, 135 | la dirección no importa, solo el ángulo (0°=180°) |
| `arrow` | 0, 45, 90, 135, 180, 225, 270, 315 | tiene dirección, todos los ángulos son distintos |
| `triangle` | 0, 90, 180, 270 | triángulo rectángulo, 4 orientaciones cardinales |
| `polygon` | ninguna en progresiones | la rotación no comunica patrón |

### `triangle` es siempre rectángulo
- El único tipo de triángulo en este schema es el rectángulo (90°)
- Las 4 orientaciones corresponden al ángulo recto en: esquina inferior-izquierda (0°), superior-izquierda (90°), superior-derecha (180°), inferior-derecha (270°)
- Para un triángulo en una progresión de lados, usa `polygon` con `sides: 3`

---

## Cómo diseñar preguntas inductivas

### Patrones recomendados para matrix 3×3
- **Progresión por fila:** cada fila añade o quita un elemento
- **Progresión por columna:** cada columna cambia una propiedad (fill, size, rotation)
- **Doble progresión:** fila y columna con reglas independientes
- La celda en `blank_position` debe ser derivable aplicando la regla — no puede ser ambigua

### Patrones recomendados para sequence
- **Progresión lineal:** una propiedad cambia en incrementos constantes (sides +1, size crece, fill cambia cíclicamente)
- **Progresiones simultáneas:** hasta 3 ShapeElements por celda, cada uno con su propia progresión independiente
- **Ejemplo de triple progresión:**
  - Element 0: `polygon` con sides creciente (3→4→5→6...)
  - Element 1: `circle` con fill cíclico (solid→outline→solid...)
  - Element 2: `line` con rotation creciente (0→45→90→135...)

### Distractores en options[]
- Exactamente 4 opciones (`AbstractCell[]`)
- Un distractor por propiedad incorrecta: fill equivocado, size equivocado, rotation equivocada, shape equivocado
- Los distractores deben ser plausibles — alguien que aplicó la regla parcialmente debería caer en ellos
- Nunca repitas la misma celda dos veces en `options`

---

## Output

Guarda el archivo en `tests/{type}/{test-id}.json`.

### Validación antes de guardar

Antes de guardar el archivo, valida el JSON generado contra `specs/schemas/test_schema.json` usando:
```bash
node scripts/validate-tests.js
```
O valida manualmente con AJV:
```javascript
const Ajv = require('ajv');
const schema = require('../specs/schemas/test_schema.json');
const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(schema);
console.log(validate(testData)); // true = válido, false = inválido
if (!validate) console.log(validate.errors);
```

**Si la validación falla:**
1. Lee los errores de AJV — son específicos (path + mensaje)
2. Corrige el JSON generado
3. Re-valida antes de guardar

### Después de guardar

Muestra un resumen:
```
Generado: tests/{type}/{test-id}.json
Preguntas: N ({breakdown por subtipo si aplica})
Patrones usados: [lista de patrones en preguntas inductivas, o tipos de stimulus en numerical]
```

---

## Checklist antes de guardar

- [ ] `id` del test coincide con el nombre del archivo
- [ ] Todas las preguntas tienen `explanation`
- [ ] `correct` está distribuido aleatoriamente — no siempre el mismo índice
- [ ] En `SequenceSpec`: `items` tiene N−1 elementos, sin `null`, `blank_index` presente
- [ ] En `MatrixSpec`: `cells` tiene exactamente 8 elementos, `blank_position` no está en `cells`
- [ ] Ningún `ShapeElement` usa `count`
- [ ] `polygon` siempre tiene `sides`
- [ ] Rotaciones dentro de los valores permitidos por shape
- [ ] Distractores plausibles pero claramente incorrectos si se aplicó la regla correcta
- [ ] JSON válido — sin trailing commas, sin comentarios
- [ ] **Validación contra schema** — `specs/schemas/test_schema.json` pasa sin errores
