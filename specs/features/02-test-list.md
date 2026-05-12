# Feature: Test List Page

## Route
`/[type]` — where `type` is `verbal`, `numerical`, or `inductive`

## Description

Lists all available tests of the given type. Each row shows the test name, status, best score, and actions.

## UI

```
← Back          Verbal Reasoning Tests

┌──────────────────┬──────────┬──────────┬──────────────────┐
│ Test             │ Status   │ Best     │ Actions          │
├──────────────────┼──────────┼──────────┼──────────────────┤
│ Verbal Test 01   │ ✓ Done   │ 9/12     │ [Review] [Retry] │
│ Verbal Test 02   │ ✓ Done   │ 7/12     │ [Review] [Retry] │
│ Verbal Test 03   │ — New    │ —        │ [Start]          │
│ Verbal Test 04   │ — New    │ —        │ [Start]          │
└──────────────────┴──────────┴──────────┴──────────────────┘
```

## Data Requirements

- `GET /api/tests?type=verbal` — returns list of tests with their best attempt info

Response shape:
```typescript
{
  tests: {
    id: string;
    name: string;
    question_count: number;
    time_limit: number;
    best_attempt: {
      id: number;
      score: number;
      total: number;
      completed_at: string;
    } | null;
    attempt_count: number;
  }[]
}
```

## Behavior

- [Start] → creates a new attempt via `POST /api/attempts` then navigates to `/[type]/[testId]?attempt=[id]`
- [Retry] → same as Start (creates a fresh attempt)
- [Review] → navigates to `/[type]/[testId]/results?attempt=[bestAttemptId]`
- "Best" score is the highest `score/total` across all completed attempts for that test
