import { NextRequest, NextResponse } from 'next/server';
import { getAttempt, saveAnswer, completeAttempt } from '@/lib/db';

type Params = Promise<{ id: string }>;

function parseId(raw: string): number | null {
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function GET(_request: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const attemptId = parseId(id);

  if (attemptId === null) {
    return NextResponse.json({ error: 'Invalid attempt id' }, { status: 400 });
  }

  const data = getAttempt(attemptId);
  if (!data) {
    return NextResponse.json({ error: 'Attempt not found or not completed' }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const attemptId = parseId(id);

  if (attemptId === null) {
    return NextResponse.json({ error: 'Invalid attempt id' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Body must be a JSON object' }, { status: 400 });
  }

  const b = body as Record<string, unknown>;

  // Complete attempt
  if (b.completed === true) {
    try {
      const result = completeAttempt(attemptId);
      return NextResponse.json({ ok: true, ...result });
    } catch {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }
  }

  // Save answer
  if (typeof b.question_index === 'number' && typeof b.answer === 'number') {
    if (!Number.isInteger(b.question_index) || b.question_index < 0) {
      return NextResponse.json({ error: 'question_index must be a non-negative integer' }, { status: 400 });
    }
    if (!Number.isInteger(b.answer) || b.answer < 0) {
      return NextResponse.json({ error: 'answer must be a non-negative integer' }, { status: 400 });
    }

    const result = saveAnswer(attemptId, b.question_index, b.answer);
    if (result === 'not_found') {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }
    if (result === 'out_of_range') {
      return NextResponse.json({ error: 'question_index or answer out of range' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json(
    { error: 'Body must contain either { completed: true } or { question_index, answer }' },
    { status: 400 },
  );
}
