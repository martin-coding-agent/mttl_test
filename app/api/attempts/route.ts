import { NextRequest, NextResponse } from 'next/server';
import { createAttempt } from '@/lib/db';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    typeof (body as Record<string, unknown>).test_id !== 'string'
  ) {
    return NextResponse.json({ error: 'Missing required field: test_id' }, { status: 400 });
  }

  const test_id = (body as { test_id: string }).test_id;

  try {
    const attempt_id = createAttempt(test_id);
    return NextResponse.json({ attempt_id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Test not found' }, { status: 404 });
  }
}
