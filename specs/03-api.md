# API Reference

All routes are Next.js Route Handlers under `app/api/`.

---

## GET /api/tests

Returns all tests with attempt stats.

**Query params:**
- `type` (optional): filter by `verbal` | `numerical` | `inductive`

**Response:**
```json
{
  "tests": [
    {
      "id": "verbal-001",
      "name": "Verbal Reasoning Test 1",
      "type": "verbal",
      "question_count": 12,
      "time_limit": 1320,
      "attempt_count": 2,
      "best_attempt": {
        "id": 3,
        "score": 9,
        "total": 12,
        "completed_at": "2024-03-15T10:22:00Z"
      }
    }
  ]
}
```

`best_attempt` is null if no completed attempts exist.

---

## POST /api/attempts

Starts a new attempt.

**Body:**
```json
{ "test_id": "verbal-001" }
```

**Response:**
```json
{ "attempt_id": 7 }
```

Creates a row in `attempts` with `started_at = now`, `answers = {}`.

---

## PATCH /api/attempts/[id]

Two use cases, distinguished by body shape.

### Save an answer

```json
{ "question_index": 2, "answer": 1 }
```

Merges `{ "2": 1 }` into the `answers` JSON column.

### Complete the test

```json
{ "completed": true }
```

Sets `completed_at = now`, computes `score` by comparing `answers` against each question's `correct` field (loaded from the JSON file), sets `total`.

**Response for both:** `{ "ok": true }`

---

## GET /api/attempts/[id]

Returns full attempt data for the results page.

**Response:**
```json
{
  "attempt": {
    "id": 7,
    "test_id": "verbal-001",
    "started_at": "2024-03-15T10:05:00Z",
    "completed_at": "2024-03-15T10:22:00Z",
    "score": 9,
    "total": 12,
    "answers": { "0": 1, "1": 3, "2": 2 }
  },
  "questions": [ /* full question objects */ ]
}
```

---

## GET /api/stats

Summary for the home page.

**Response:**
```json
{
  "verbal":    { "total": 4, "completed": 2, "avg_score": 0.75 },
  "numerical": { "total": 3, "completed": 1, "avg_score": 0.55 },
  "inductive": { "total": 5, "completed": 3, "avg_score": 0.72 }
}
```
