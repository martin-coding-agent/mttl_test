import type { VerbalQuestion } from '@/lib/types';

type VerbalRendererProps = {
  question: VerbalQuestion;
};

export default function VerbalRenderer({ question }: VerbalRendererProps) {
  return (
    <div className="max-h-48 overflow-y-auto rounded border border-gray-200 bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
      {question.passage}
    </div>
  );
}
