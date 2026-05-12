// ─── SQLite / API response types ─────────────────────────────────────────────

export type TypeStats = {
  total: number;
  completed: number;
  avg_score: number; // 0–1; NaN when completed === 0
};

export type BestAttempt = {
  id: number;
  score: number;
  total: number;
  completed_at: string;
};

export type TestWithBestAttempt = {
  id: string;
  name: string;
  type: TestType;
  question_count: number;
  time_limit: number; // seconds
  attempt_count: number;
  best_attempt: BestAttempt | null;
};

export type AttemptRecord = {
  id: number;
  test_id: string;
  started_at: string;
  completed_at: string;
  score: number;
  total: number;
  answers: Record<string, number>; // { "0": 2, "1": 0, ... }
};

export type AttemptWithQuestions = {
  attempt: AttemptRecord;
  questions: Question[];
};

// ─── Test file ────────────────────────────────────────────────────────────────

export type TestType = 'verbal' | 'numerical' | 'inductive';

export type TestFile = {
  id: string;
  name: string;
  type: TestType;
  time_limit: number; // seconds
  questions: Question[];
};

export type Question = VerbalQuestion | NumericalQuestion | AbstractQuestion;

// ─── Verbal ──────────────────────────────────────────────────────────────────

export type VerbalQuestion = {
  id: string;
  type: 'verbal';
  passage: string;
  question: string;
  options: string[];
  correct: number; // 0-based index
  explanation?: string;
};

// ─── Numerical ───────────────────────────────────────────────────────────────

export type NumericalQuestion = {
  id: string;
  type: 'numerical';
  stimulus: NumericalStimulus;
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
};

export type NumericalStimulus =
  | { kind: 'text'; content: string }
  | { kind: 'table'; caption?: string; headers: string[]; rows: (string | number)[][] }
  | { kind: 'chart'; chart_type: 'bar' | 'line' | 'pie'; title?: string; data: ChartDataPoint[] };

export type ChartDataPoint = {
  label: string;
  [series: string]: string | number;
};

// ─── Abstract / Inductive ────────────────────────────────────────────────────

export type AbstractQuestion = {
  id: string;
  type: 'inductive';
  format: 'matrix' | 'sequence';
  question: string;
  matrix?: MatrixSpec;
  sequence?: SequenceSpec;
  options: AbstractCell[];
  correct: number; // 0-based index into options
  explanation?: string;
};

export type MatrixSpec = {
  blank_position: [number, number]; // [row, col], 0-based; always 3x3
  cells: MatrixCell[]; // 8 cells (all except the blank)
};

export type MatrixCell = {
  position: [number, number]; // [row, col]
  elements: ShapeElement[];
};

export type SequenceSpec = {
  items: AbstractCell[]; // N-1 complete cells (blank excluded)
  blank_index: number; // 0-based position of the blank when rendered
};

export type AbstractCell = {
  elements: ShapeElement[]; // index 0 = bottom layer, last = top
};

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'cross'
  | 'arrow'
  | 'line'
  | 'polygon';

export type FillKind = 'solid' | 'outline' | 'hatched' | 'dotted';

export type ColorKind = 'black' | 'white' | 'gray';

export type SizeKind = 'small' | 'medium' | 'large';

export type PositionKind =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type ShapeElement = {
  shape: ShapeKind;
  sides?: number; // required when shape === 'polygon' (min 3); ignored otherwise
  fill: FillKind;
  color?: ColorKind; // default: 'black'
  size: SizeKind;
  rotation?: number; // degrees; valid values depend on shape (see specs/02-data-models.md)
  position?: PositionKind; // default: 'center'
};
