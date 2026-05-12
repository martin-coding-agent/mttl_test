import Link from 'next/link';
import { getStats, getTests } from '@/lib/db';

type TypeCardData = {
  type: string;
  label: string;
  description: string;
  avgQuestions: number;
  avgTimeMin: number;
  completed: number;
  total: number;
  avgScore: number | null;
};

function formatTime(seconds: number): string {
  const m = Math.round(seconds / 60);
  return `${m}m`;
}

export default function Home() {
  const stats = getStats();

  const types: Array<{ type: string; label: string; description: string }> = [
    { type: 'inductive', label: 'Inductive Reasoning', description: 'Pattern recognition' },
    { type: 'numerical', label: 'Numerical Reasoning', description: 'Data interpretation' },
    { type: 'verbal', label: 'Verbal Reasoning', description: 'Reading comprehension' },
  ];

  const cards: TypeCardData[] = types.map(({ type, label, description }) => {
    const tests = getTests(type);
    const avgQuestions = tests.length > 0
      ? Math.round(tests.reduce((sum, t) => sum + t.question_count, 0) / tests.length)
      : 0;
    const avgTimeSec = tests.length > 0
      ? Math.round(tests.reduce((sum, t) => sum + t.time_limit, 0) / tests.length)
      : 0;

    return {
      type,
      label,
      description,
      avgQuestions,
      avgTimeMin: avgTimeSec,
      completed: stats[type as keyof typeof stats].completed,
      total: stats[type as keyof typeof stats].total,
      avgScore: stats[type as keyof typeof stats].avg_score,
    };
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-8 text-center text-3xl font-bold text-gray-900">
        Aptitude Test Practice
      </h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const pct = card.avgScore !== null && !Number.isNaN(card.avgScore)
            ? Math.round(card.avgScore * 100)
            : null;

          return (
            <div
              key={card.type}
              className="flex flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-gray-900">{card.label}</h2>
              <p className="mt-1 text-sm text-gray-500">{card.description}</p>

              <div className="mt-4 text-sm text-gray-600">
                <span className="font-medium">{card.avgQuestions}</span> questions ·{' '}
                <span className="font-medium">{formatTime(card.avgTimeMin)}</span>
              </div>

              <div className="mt-3 text-sm">
                <span className="font-medium text-gray-700">{card.completed}/{card.total}</span>{' '}
                <span className="text-gray-500">completed</span>
              </div>

              <div className="mt-1 text-sm">
                {pct !== null ? (
                  <span className="text-gray-500">
                    avg <span className="font-medium text-gray-700">{pct}%</span>
                  </span>
                ) : (
                  <span className="text-gray-400">No scores yet</span>
                )}
              </div>

              <Link
                href={`/${card.type}`}
                className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-indigo-700"
              >
                Practice
              </Link>
            </div>
          );
        })}
      </div>
    </main>
  );
}
