import 'server-only';
import fs from 'fs';
import path from 'path';
import type { TestFile, TestType } from '@/lib/types';

const TESTS_DIR = path.join(process.cwd(), 'tests');
const TEST_TYPES: TestType[] = ['verbal', 'numerical', 'inductive'];

export type TestFileMeta = {
  id: string;
  type: TestType;
  name: string;
  filePath: string;
  timeLimit: number;
  questionCount: number;
}

export function scanTestFiles(): TestFileMeta[] {
  const results: TestFileMeta[] = [];

  for (const type of TEST_TYPES) {
    const dir = path.join(TESTS_DIR, type);
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));

    for (const file of files) {
      const filePath = path.join(dir, file);
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<TestFile>;

        if (!parsed.id || !parsed.type || !parsed.name || !parsed.time_limit || !parsed.questions) {
          console.error(`[tests] skipping ${filePath}: missing required fields`);
          continue;
        }

        results.push({
          id: parsed.id,
          type: parsed.type as TestType,
          name: parsed.name,
          filePath,
          timeLimit: parsed.time_limit,
          questionCount: parsed.questions.length,
        });
      } catch {
        console.error(`[tests] skipping ${filePath}: invalid JSON`);
      }
    }
  }

  return results;
}

const fileCache = new Map<string, TestFile>();

export function loadTestFile(filePath: string): TestFile {
  const cached = fileCache.get(filePath);
  if (cached) return cached;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const testFile = JSON.parse(raw) as TestFile;
  fileCache.set(filePath, testFile);
  return testFile;
}
