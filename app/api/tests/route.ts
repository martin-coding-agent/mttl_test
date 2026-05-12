import { NextRequest, NextResponse } from 'next/server';
import { getTests } from '@/lib/db';

const VALID_TYPES = new Set(['verbal', 'numerical', 'inductive']);

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get('type');

  if (type !== null && !VALID_TYPES.has(type)) {
    return NextResponse.json(
      { error: `Invalid type. Must be one of: ${[...VALID_TYPES].join(', ')}` },
      { status: 400 },
    );
  }

  const tests = getTests(type ?? undefined);
  return NextResponse.json({ tests });
}
