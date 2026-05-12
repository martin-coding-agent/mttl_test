# Feature: Test Runner

## Route
`/[type]/[testId]?attempt=[attemptId]`

## Description

Delivers the test one question at a time. Timer counts down from the test's `time_limit`. Answering saves the response immediately. User can navigate back and forward within attempted questions.

## UI Layout

```
┌──────────────────────────────────────────────────────┐
│  Verbal Test 01                   ⏱ 18:42 remaining  │
│  Question 3 of 12                                    │
│──────────────────────────────────────────────────────│
│                                                      │
│  [Question stimulus rendered by type-specific        │
│   component: VerbalRenderer / NumericalRenderer /    │
│   AbstractRenderer]                                  │
│                                                      │
│──────────────────────────────────────────────────────│
│  ○ A. Option text                                    │
│  ● B. Option text   ← selected                      │
│  ○ C. Option text                                    │
│  ○ D. Option text                                    │
│──────────────────────────────────────────────────────│
│  [← Prev]    [1][2][●3][4]…[12]    [Next →]         │
│                              [Submit Test]           │
└──────────────────────────────────────────────────────┘
```

## Behavior

### Navigation
- Prev / Next buttons and the question number pills navigate between questions.
- Answered questions show filled pills; unanswered show empty.
- User can jump to any question at any time.

### Saving answers
- Selecting an option immediately calls `PATCH /api/attempts/[id]` with `{ question_index, answer }`.
- No explicit "save" button — autosave on selection.

### Timer
- Runs client-side (`setInterval`). Displays `MM:SS`.
- When it reaches 0, the test is auto-submitted.
- Timer state is not persisted server-side — if the page is refreshed, the timer resets to `time_limit` minus elapsed time (calculated from `started_at` in the attempt record).

### Submission
- [Submit Test] is enabled after at least one answer is given.
- On submit: `PATCH /api/attempts/[id]` with `{ completed: true }` → server computes score → redirects to `/[type]/[testId]/results?attempt=[id]`.
- Confirmation dialog before submitting if there are unanswered questions.

### Renderers
The test runner delegates question display to a renderer component based on `question.type`:

| type | component |
|------|-----------|
| `verbal` | `<VerbalRenderer>` |
| `numerical` | `<NumericalRenderer>` |
| `inductive` | `<AbstractRenderer>` |

Each renderer receives the full question object and renders the stimulus. The options list and selection UI are handled by the test runner (shared across all types).
