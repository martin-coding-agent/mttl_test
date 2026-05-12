import Link from 'next/link';
import { getTests } from '@/lib/db';
import StartButton from '@/components/StartButton';

const VALID_TYPES = ['verbal', 'numerical', 'inductive'] as const;

type PageParams = {
  type: string;
};

function formatTypeName(type: string): string {
  return `${type.charAt(0).toUpperCase() + type.slice(1)} Reasoning Tests`;
}

export default async function TestListPage({ params }: { params: Promise<PageParams> }) {
  const { type } = await params;

  if (!VALID_TYPES.includes(type as (typeof VALID_TYPES)[number])) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-xl font-semibold text-red-600">Invalid test type</h1>
        <p className="mt-2 text-gray-500">Type must be one of: {VALID_TYPES.join(', ')}</p>
        <Link href="/" className="mt-4 inline-block text-indigo-600 hover:underline">
          ← Back to home
        </Link>
      </div>
    );
  }

  const tests = getTests(type);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/" className="text-indigo-600 hover:underline">
          ← Back
        </Link>
        <h1 className="text-xl font-semibold">{formatTypeName(type)}</h1>
      </div>

      {tests.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white px-6 py-8 text-center text-gray-500">
          No tests available for this type.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Test</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Best</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Attempts</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tests.map((test) => {
                const isDone = test.attempt_count > 0 && test.best_attempt !== null;
                return (
                  <tr key={test.id} className="border-b border-gray-100 last:border-b-0">
                    <td className="px-4 py-3 font-medium">{test.name}</td>
                    <td className="px-4 py-3">
                      {isDone ? (
                        <span className="text-green-600">✓ Done</span>
                      ) : (
                        <span className="text-gray-400">— New</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isDone ? `${test.best_attempt!.score}/${test.best_attempt!.total}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{test.attempt_count}</td>
                    <td className="px-4 py-3">
                      <StartButton
                        type={type}
                        testId={test.id}
                        isDone={isDone}
                        bestAttemptId={test.best_attempt?.id ?? null}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
