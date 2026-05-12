# Feature: Results Page

## Route
`/[type]/[testId]/results?attempt=[attemptId]`

## Description

Displays the final score and a full review of every question: what the user answered, what the correct answer was, and the optional explanation.

## UI

```
┌────────────────────────────────────────────────────────┐
│  Verbal Test 01 — Results                              │
│                                                        │
│              9 / 12    75%                             │
│         ████████████░░░                                │
│                                                        │
│  Completed in 14:32                                    │
│                                                        │
│  [Retry Test]                [← Back to List]          │
├────────────────────────────────────────────────────────┤
│  Q1  ✓  Which conclusion…    Your answer: B (correct)  │
│  Q2  ✗  The passage states…  Your: A  Correct: C       │
│         Explanation: "C is correct because…"          │
│  Q3  ✓  …                                             │
│  …                                                    │
└────────────────────────────────────────────────────────┘
```

## Data Requirements

`GET /api/attempts/[id]` returns:

```typescript
{
  attempt: {
    id: number;
    test_id: string;
    started_at: string;
    completed_at: string;
    score: number;
    total: number;
    answers: Record<string, number>;  // { "0": 2, "1": 0, ... }
  };
  questions: Question[];  // full question objects with correct + explanation
}
```

## Behavior

- Each question row shows the stimulus summary (first ~80 chars of passage / question text), the user's answer letter, the correct answer letter, and the explanation if present.
- For abstract questions the review shows a small inline SVG of the correct answer option.
- [Retry Test] → `POST /api/attempts` (new attempt) → navigate to test runner.
- [Back to List] → `/[type]`.
- This page is also reachable from the test list via [Review] on a completed attempt.
