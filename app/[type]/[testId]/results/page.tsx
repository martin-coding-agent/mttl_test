import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getAttempt, getTestById } from '@/lib/db';
import ResultsQuestionRow from '@/components/ResultsQuestionRow';

type PageParams = {
  type: string;
  testId: string;
};

type SearchParams = {
  attempt?: string;
};

function formatTime(startedAt: string, completedAt: string): string {
  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();
  const totalSeconds = Math.floor((end - start) / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default async function ResultsPage({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<SearchParams>;
}) {
  const { type, testId } = await params;
  const { attempt } = await searchParams;

  if (!attempt) {
    notFound();
  }

  const attemptId = parseInt(attempt, 10);
  if (!Number.isFinite(attemptId) || attemptId <= 0) {
    notFound();
  }

  const data = getAttempt(attemptId);
  if (!data) {
    notFound();
  }

  const testInfo = getTestById(testId);

  const percentage = data.attempt.total > 0
    ? Math.round((data.attempt.score / data.attempt.total) * 100)
    : 0;

  const elapsed = formatTime(data.attempt.started_at, data.attempt.completed_at);

  const barWidth = `${percentage}%`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-xl font-semibold text-gray-800">
          {testInfo?.name ?? 'Test'} — Results
        </h1>

        {/* Score */}
        <div className="mt-4">
          <div className="text-4xl font-bold text-gray-900">
            {data.attempt.score} / {data.attempt.total}
          </div>
          <div className="mt-1 text-2xl font-semibold text-gray-600">{percentage}%</div>
        </div>

        {/* Progress bar */}
        <div className="mx-auto mt-4 h-3 w-64 overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full rounded-full transition-all ${
              percentage >= 70 ? 'bg-green-500' : percentage >= 40 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: barWidth }}
          />
        </div>

        {/* Time */}
        <p className="mt-3 text-sm text-gray-500">Completed in {elapsed}</p>

        {/* Actions */}
        <div className="mt-4 flex justify-center gap-4">
          <Link
            href={`/${type}`}
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Retry Test
          </Link>
          <Link
            href={`/${type}`}
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            ← Back to List
          </Link>
        </div>
      </div>

      {/* Question Review */}
      <div className="rounded-lg border border-gray-200 bg-white px-6">
        <h2 className="border-b border-gray-200 py-3 text-sm font-semibold text-gray-600">
          Question Review
        </h2>
        {data.questions.map((question, i) => {
          const userAnswer = data.attempt.answers[String(i)];
          return (
            <ResultsQuestionRow
              key={question.id}
              question={question}
              userAnswerIndex={userAnswer ?? null}
              questionNumber={i + 1}
            />
          );
        })}
      </div>
    </div>
  );
}
