# LOG-IMPL-BUGFIXES-20260429

## Tarea
Fix 3 low-risk bugs identified after review of features 04-05.

## Status
DONE

## Fixes applied

### Fix 1 — Race condition in saveAnswer (`lib/db.ts:200-202`)
**Problem:** Read-modify-write cycle — concurrent PATCH calls for different questions read the same `answers` JSON, modify different keys, and the second UPDATE overwrites the first.

**Fix:** Replace with atomic `json_set`:
```typescript
// Before: read JSON.parse → modify → JSON.stringify → UPDATE
const answers = JSON.parse(row.answers) as Record<string, number>;
answers[String(questionIndex)] = answer;
db.prepare('UPDATE attempts SET answers = ? WHERE id = ?').run(JSON.stringify(answers), attemptId);

// After: atomic json_set
db.prepare('UPDATE attempts SET answers = json_set(answers, ?, ?) WHERE id = ?')
  .run(`$.${questionIndex}`, answer, attemptId);
```
This eliminates the entire read-modify-write cycle. SQLite handles the JSON manipulation atomically within a single UPDATE statement.

### Fix 2 — Double-completion guard (`lib/db.ts:209-217`)
**Problem:** `completeAttempt` had no server-side guard against being called twice. A network failure + retry or browser back + resubmit could recalculate score and overwrite `completed_at`.

**Fix:** Added idempotency check:
```typescript
// SELECT now includes completed_at, score, total
const row = db.prepare(
  'SELECT test_id, answers, completed_at, score, total FROM attempts WHERE id = ?'
).get(attemptId);

if (row.completed_at) {
  return { score: row.score ?? 0, total: row.total ?? 0 };
}
```
Returns cached result if already completed, making the function idempotent.

### Fix 3 — Timer interval recreation (`TestRunner.tsx:117`)
**Problem:** `[timeLeft, submitting]` dependency caused the useEffect to cleanup and recreate the interval every second.

**Fix:** Removed `timeLeft` from dependency array:
```typescript
// Before
}, [timeLeft, submitting]);

// After
}, [submitting]);
```
The interval callback uses `setTimeLeft(prev => prev - 1)` functional form, which doesn't need `timeLeft` in the closure. The self-managing `prev <= 1` check handles termination. The interval now stays alive for the entire test duration.

## Quality gates
- typecheck: CANNOT RUN (node not available in this environment)
- lint: CANNOT RUN (node not available in this environment)

Edits verified manually — syntax correct, TypeScript types align.

## TODOs pending
None

## Bloqueantes
None
