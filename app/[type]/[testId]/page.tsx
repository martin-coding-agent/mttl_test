import { notFound } from 'next/navigation';
import { getTestById } from '@/lib/db';
import { loadTestFile } from '@/lib/tests';
import TestRunner from '@/components/TestRunner';

type PageParams = {
  type: string;
  testId: string;
};

type SearchParams = {
  attempt?: string;
};

export default async function TestRunnerPage({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<SearchParams>;
}) {
  const { type, testId } = await params;
  const { attempt } = await searchParams;

  if (!attempt) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-xl font-semibold text-red-600">No attempt ID provided</h1>
        <p className="mt-2 text-gray-500">You must start a test before accessing it.</p>
        <a href={`/${type}`} className="mt-4 inline-block text-indigo-600 hover:underline">
          ← Back to test list
        </a>
      </div>
    );
  }

  const attemptId = parseInt(attempt, 10);
  if (!Number.isFinite(attemptId) || attemptId <= 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h1 className="text-xl font-semibold text-red-600">Invalid attempt ID</h1>
        <a href={`/${type}`} className="mt-4 inline-block text-indigo-600 hover:underline">
          ← Back to test list
        </a>
      </div>
    );
  }

  const testInfo = getTestById(testId);
  if (!testInfo) {
    notFound();
  }

  const testFile = loadTestFile(testInfo.file_path);

  return (
    <TestRunner
      type={type as 'verbal' | 'numerical' | 'inductive'}
      testId={testId}
      testName={testInfo.name}
      attemptId={attemptId}
      timeLimit={testInfo.time_limit}
      questions={testFile.questions}
    />
  );
}
