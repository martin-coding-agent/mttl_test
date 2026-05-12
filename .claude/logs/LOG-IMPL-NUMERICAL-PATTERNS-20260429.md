# LOG-IMPL-NUMERICAL-PATTERNS-20260429

## Tarea
Extend generate-jsonTest.md with comprehensive numerical calculation patterns.

## Status
DONE

## Archivos modificados

- `.claude/commands/generate-jsonTest.md` — Added "Patrones de cálculo numérico" section (~196 new lines)

## Contenido añadido

### Tabla de 20 patrones de cálculo

| Rango | Patrones | Nuevos |
|-------|----------|--------|
| P01-P10 | Ya cubiertos en tests existentes | — |
| P11 | Conversión de divisas | ✅ NUEVO |
| P12 | Margen de beneficio / markup | ✅ NUEVO |
| P13 | CAGR / crecimiento compuesto | ✅ NUEVO |
| P14 | Ratio entre métricas | ✅ NUEVO |
| P15 | Conversión de unidades | ✅ NUEVO |
| P16 | Puntos % vs porcentaje | ✅ NUEVO |
| P17 | Total acumulado / running total | ✅ NUEVO |
| P18 | Mezcla / promedio ponderado | ✅ NUEVO |
| P19 | Extrapolación temporal | ✅ NUEVO |
| P20 | Inflación / real vs nominal | ✅ NUEVO |

### Para cada patrón:
- Descripción (qué mide, cuándo aparece)
- Stimulus típico (table/chart/text)
- Fórmula de cálculo
- Ejemplo concreto de pregunta
- Distractores típicos (errores comunes)
- Frecuencia recomendada por test

### Reglas de distribución añadidas:
1. Mínimo `ceil(N × 0.7)` patrones distintos por test
2. Máximo 2 repeticiones por patrón
3. Diversidad de stimulus obligatoria (1 table + 1 chart + 1 text)
4. Al menos 1 stimulus compartido (2-3 preguntas)
5. Dificultad progresiva (simple → intermedia → compleja)
6. Distribución: 30% básicas, 40% intermedias, 30% complejas

## Impacto en subagentes opencode

No se requiere cambio en `opencode.json`. El agente `generate-jsonTest` usa:
```json
"prompt": "{file:./.claude/commands/generate-jsonTest.md}"
```
Auto-sync: al actualizar el archivo, el subagente usa las nuevas instrucciones automáticamente.

## Quality gates

- typecheck: N/A (no code changes)
- lint: N/A (no code changes)
- validate-tests: N/A (no test changes)

## TODOs pendientes

- Generar un nuevo test numérico (numerical-003) usando los patrones extendidos para verificar cobertura

## Bloqueantes

Ninguno
