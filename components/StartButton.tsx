'use client';

import { useRouter } from 'next/navigation';

type StartButtonProps = {
  type: string;
  testId: string;
  isDone: boolean;
  bestAttemptId: number | null;
};

export default function StartButton({ type, testId, isDone, bestAttemptId }: StartButtonProps) {
  const router = useRouter();

  async function startAttempt() {
    const res = await fetch('/api/attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ test_id: testId }),
    });

    if (!res.ok) return;

    const data = (await res.json()) as { attempt_id: number };
    router.push(`/${type}/${testId}?attempt=${data.attempt_id}`);
  }

  if (isDone && bestAttemptId !== null) {
    return (
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/${type}/${testId}/results?attempt=${bestAttemptId}`)}
          className="rounded border border-gray-300 px-3 py-1 text-gray-700 hover:bg-gray-50"
        >
          Review
        </button>
        <button
          onClick={startAttempt}
          className="rounded bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={startAttempt}
      className="rounded bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-700"
    >
      Start
    </button>
  );
}
