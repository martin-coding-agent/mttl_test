import type { Question, VerbalQuestion, AbstractQuestion } from '@/lib/types';
import { renderPatterns, renderShapeElement } from '@/components/renderers/abstract-helpers';

type ResultsQuestionRowProps = {
  question: Question;
  userAnswerIndex: number | null;
  questionNumber: number;
};

function getAnswerLetter(index: number | null): string {
  if (index === null) return '—';
  return String.fromCharCode(65 + index);
}

function getSummary(question: Question): string {
  if (question.type === 'verbal') {
    return (question as VerbalQuestion).passage;
  }
  return question.question;
}

function isCorrect(question: Question, userAnswerIndex: number | null): boolean {
  return userAnswerIndex !== null && userAnswerIndex === question.correct;
}

function renderAbstractMini(
  question: AbstractQuestion,
  correctIndex: number,
) {
  const cellSize = 48;
  const option = question.options[correctIndex];
  if (!option) return null;

  const miniId = `mini-${question.id}`;
  return (
    <div className="shrink-0">
      <svg width={cellSize} height={cellSize} className="rounded border border-gray-200 bg-white">
        {renderPatterns(miniId)}
        <g>
          {option.elements.map((el, j) =>
            renderShapeElement(el, cellSize / 2, cellSize / 2, `${miniId}-el${j}`),
          )}
        </g>
      </svg>
    </div>
  );
}

export default function ResultsQuestionRow({
  question,
  userAnswerIndex,
  questionNumber,
}: ResultsQuestionRowProps) {
  const correct = isCorrect(question, userAnswerIndex);
  const summary = getSummary(question);
  const summaryPreview = summary.length > 80 ? `${summary.slice(0, 80)}…` : summary;
  const userLetter = getAnswerLetter(userAnswerIndex);
  const correctLetter = getAnswerLetter(question.correct);

  return (
    <div className={`border-b border-gray-100 py-4 last:border-b-0 ${!correct ? 'bg-red-50/50' : ''}`}>
      <div className="flex items-start gap-3">
        {/* Question number + status */}
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm font-semibold text-gray-500">Q{questionNumber}</span>
          <span className={`text-lg ${correct ? 'text-green-600' : 'text-red-500'}`}>
            {correct ? '✓' : '✗'}
          </span>
        </div>

        {/* Question summary */}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-700">{summaryPreview}</p>

          {/* Answer comparison */}
          {question.type === 'inductive' ? (
            <div className="mt-2 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Your:</span>
                <span className={`text-sm font-medium ${correct ? 'text-green-600' : 'text-red-500'}`}>
                  {userLetter}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Correct:</span>
                <span className="text-sm font-medium text-green-600">{correctLetter}</span>
              </div>
              {renderAbstractMini(question as AbstractQuestion, question.correct)}
            </div>
          ) : (
            <div className="mt-1 flex gap-4">
              <span className="text-xs text-gray-500">
                Your answer: <span className={`font-medium ${correct ? 'text-green-600' : 'text-red-500'}`}>{userLetter}</span>
                {correct && ' (correct)'}
              </span>
              {!correct && (
                <span className="text-xs text-gray-500">
                  Correct: <span className="font-medium text-green-600">{correctLetter}</span>
                </span>
              )}
            </div>
          )}

          {/* Explanation */}
          {question.explanation && !correct && (
            <p className="mt-1 text-xs text-gray-500 italic">
              Explanation: {question.explanation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
