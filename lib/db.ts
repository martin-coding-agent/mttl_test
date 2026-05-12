import 'server-only';
import path from 'path';
import Database from 'better-sqlite3';
import fs from 'fs';
import { scanTestFiles, loadTestFile } from '@/lib/tests';
import type {
  TypeStats,
  TestWithBestAttempt,
  AttemptWithQuestions,
  BestAttempt,
} from '@/lib/types';

export type TestInfo = {
  id: string;
  name: string;
  type: 'verbal' | 'numerical' | 'inductive';
  question_count: number;
  time_limit: number;
  file_path: string;
};

// ─── Singleton ────────────────────────────────────────────────────────────────

declare global {
  var __aptDb: Database.Database | undefined;
}

function initDb(): Database.Database {
  const dbPath = path.join(process.cwd(), 'app.db');
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const schema = fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf-8');
  db.exec(schema);

  syncTests(db);
  return db;
}

const db: Database.Database =
  process.env.NODE_ENV === 'production'
    ? initDb()
    : (global.__aptDb ??= initDb());

// ─── Internal helpers ─────────────────────────────────────────────────────────

type AttemptRow = {
  id: number;
  test_id: string;
  started_at: string;
  completed_at: string | null;
  score: number | null;
  total: number | null;
  answers: string;
};

type TestRow = {
  id: string;
  name: string;
  type: string;
  question_count: number;
  time_limit: number;
  file_path: string;
};

function syncTests(database: Database.Database): void {
  const upsert = database.prepare(`
    INSERT INTO tests (id, type, name, file_path, question_count, time_limit)
    VALUES (@id, @type, @name, @filePath, @questionCount, @timeLimit)
    ON CONFLICT(id) DO UPDATE SET
      name           = excluded.name,
      file_path      = excluded.file_path,
      question_count = excluded.question_count,
      time_limit     = excluded.time_limit
  `);

  const sync = database.transaction(() => {
    for (const meta of scanTestFiles()) {
      upsert.run(meta);
    }
  });
  sync();
}

// ─── Exported queries ─────────────────────────────────────────────────────────

export function getStats(): {
  verbal: TypeStats;
  numerical: TypeStats;
  inductive: TypeStats;
} {
  const types = ['verbal', 'numerical', 'inductive'] as const;
  const out = {} as Record<string, TypeStats>;

  const stmtTotal = db.prepare<[string], { count: number }>(
    'SELECT COUNT(*) as count FROM tests WHERE type = ?',
  );
  const stmtCompleted = db.prepare<[string], { count: number }>(
    `SELECT COUNT(DISTINCT test_id) as count
     FROM attempts
     WHERE completed_at IS NOT NULL
       AND test_id IN (SELECT id FROM tests WHERE type = ?)`,
  );
  const stmtAvg = db.prepare<[string], { avg: number | null }>(
    `SELECT AVG(CAST(score AS FLOAT) / total) as avg
     FROM attempts
     WHERE completed_at IS NOT NULL
       AND test_id IN (SELECT id FROM tests WHERE type = ?)`,
  );

  for (const type of types) {
    const total = stmtTotal.get(type)!.count;
    const completed = stmtCompleted.get(type)!.count;
    const avg = stmtAvg.get(type)!.avg;
    out[type] = { total, completed, avg_score: avg ?? NaN };
  }

  return out as { verbal: TypeStats; numerical: TypeStats; inductive: TypeStats };
}

export function getTests(type?: string): TestWithBestAttempt[] {
  const rows = type
    ? db.prepare<[string], TestRow>('SELECT * FROM tests WHERE type = ? ORDER BY name').all(type)
    : db.prepare<[], TestRow>('SELECT * FROM tests ORDER BY type, name').all();

  const stmtCount = db.prepare<[string], { count: number }>(
    `SELECT COUNT(*) as count FROM attempts WHERE test_id = ? AND completed_at IS NOT NULL`,
  );
  const stmtBest = db.prepare<[string], { id: number; score: number; total: number; completed_at: string }>(
    `SELECT id, score, total, completed_at
     FROM attempts
     WHERE test_id = ? AND completed_at IS NOT NULL
     ORDER BY CAST(score AS FLOAT) / total DESC, completed_at DESC
     LIMIT 1`,
  );

  return rows.map((row) => {
    const attempt_count = stmtCount.get(row.id)!.count;
    const best = stmtBest.get(row.id);
    const best_attempt: BestAttempt | null = best
      ? { id: best.id, score: best.score, total: best.total, completed_at: best.completed_at }
      : null;

    return {
      id: row.id,
      name: row.name,
      type: row.type as 'verbal' | 'numerical' | 'inductive',
      question_count: row.question_count,
      time_limit: row.time_limit,
      attempt_count,
      best_attempt,
    };
  });
}

export function getTestById(testId: string): TestInfo | null {
  const row = db
    .prepare<[string], TestRow>('SELECT * FROM tests WHERE id = ?')
    .get(testId);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    type: row.type as 'verbal' | 'numerical' | 'inductive',
    question_count: row.question_count,
    time_limit: row.time_limit,
    file_path: row.file_path,
  };
}

export function createAttempt(testId: string): number {
  const result = db
    .prepare<[string]>('INSERT INTO attempts (test_id) VALUES (?)')
    .run(testId);
  return Number(result.lastInsertRowid);
}

export function saveAnswer(
  attemptId: number,
  questionIndex: number,
  answer: number,
): 'ok' | 'not_found' | 'out_of_range' {
  const row = db
    .prepare<[number], Pick<AttemptRow, 'answers' | 'test_id'>>(
      'SELECT test_id, answers FROM attempts WHERE id = ?',
    )
    .get(attemptId);
  if (!row) return 'not_found';

  const testRow = db
    .prepare<[string], Pick<TestRow, 'file_path'>>('SELECT file_path FROM tests WHERE id = ?')
    .get(row.test_id);
  if (!testRow) return 'not_found';

  const testFile = loadTestFile(testRow.file_path);
  if (questionIndex >= testFile.questions.length) return 'out_of_range';
  if (answer >= testFile.questions[questionIndex].options.length) return 'out_of_range';

  db.prepare<[string, number, number]>(
    'UPDATE attempts SET answers = json_set(answers, ?, ?) WHERE id = ?',
  ).run(`$.${questionIndex}`, answer, attemptId);

  return 'ok';
}

export function completeAttempt(attemptId: number): { score: number; total: number } {
  const row = db
    .prepare<[number], Pick<AttemptRow, 'answers' | 'test_id' | 'completed_at' | 'score' | 'total'>>(
      'SELECT test_id, answers, completed_at, score, total FROM attempts WHERE id = ?',
    )
    .get(attemptId);
  if (!row) throw new Error(`Attempt ${attemptId} not found`);

  if (row.completed_at) {
    return { score: row.score ?? 0, total: row.total ?? 0 };
  }

  const answers = JSON.parse(row.answers) as Record<string, number>;

  const testRow = db
    .prepare<[string], Pick<TestRow, 'file_path'>>('SELECT file_path FROM tests WHERE id = ?')
    .get(row.test_id);
  if (!testRow) throw new Error(`Test ${row.test_id} not found`);

  const testFile = loadTestFile(testRow.file_path);
  const total = testFile.questions.length;
  let score = 0;

  for (let i = 0; i < total; i++) {
    if (answers[String(i)] === testFile.questions[i].correct) score++;
  }

  db.prepare<[number, number, number]>(
    'UPDATE attempts SET completed_at = CURRENT_TIMESTAMP, score = ?, total = ? WHERE id = ?',
  ).run(score, total, attemptId);

  return { score, total };
}

export function getAttempt(attemptId: number): AttemptWithQuestions | null {
  const row = db
    .prepare<[number], AttemptRow>('SELECT * FROM attempts WHERE id = ?')
    .get(attemptId);
  if (!row || !row.completed_at) return null;

  const testRow = db
    .prepare<[string], Pick<TestRow, 'file_path'>>('SELECT file_path FROM tests WHERE id = ?')
    .get(row.test_id);
  if (!testRow) return null;

  const testFile = loadTestFile(testRow.file_path);

  return {
    attempt: {
      id: row.id,
      test_id: row.test_id,
      started_at: row.started_at,
      completed_at: row.completed_at,
      score: row.score ?? 0,
      total: row.total ?? 0,
      answers: JSON.parse(row.answers) as Record<string, number>,
    },
    questions: testFile.questions,
  };
}
