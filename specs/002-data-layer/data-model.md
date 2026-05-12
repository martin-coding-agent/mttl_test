# Data Model: SPEC-002

Referencia canónica: `specs/02-data-models.md`

## db/schema.sql

```sql
CREATE TABLE IF NOT EXISTS tests (
  id             TEXT PRIMARY KEY,
  type           TEXT NOT NULL CHECK(type IN ('verbal', 'numerical', 'inductive')),
  name           TEXT NOT NULL,
  file_path      TEXT NOT NULL,
  question_count INTEGER NOT NULL,
  time_limit     INTEGER NOT NULL,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attempts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  test_id      TEXT NOT NULL REFERENCES tests(id),
  started_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  score        INTEGER,
  total        INTEGER,
  answers      TEXT DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_attempts_test_id ON attempts(test_id);
CREATE INDEX IF NOT EXISTS idx_attempts_completed ON attempts(completed_at);
```

## lib/types.ts (extracto relevante para esta feature)

Ver `specs/02-data-models.md` para la definición completa de `Question`, `VerbalQuestion`,
`NumericalQuestion`, `AbstractQuestion`, `ShapeElement`, etc.

Este archivo se crea en SPEC-001 y se usa aquí sin modificaciones.
