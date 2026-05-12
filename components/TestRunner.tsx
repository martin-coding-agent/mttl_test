'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Question, VerbalQuestion, NumericalQuestion, AbstractQuestion } from '@/lib/types';
import VerbalRenderer from '@/components/renderers/VerbalRenderer';
import NumericalRenderer from '@/components/renderers/NumericalRenderer';
import AbstractRenderer from '@/components/renderers/AbstractRenderer';
import AbstractOptionsRenderer from '@/components/AbstractOptionsRenderer';

type TestRunnerProps = {
  type: 'verbal' | 'numerical' | 'inductive';
  testId: string;
  testName: string;
  attemptId: number;
  timeLimit: number;
  questions: Question[];
};

export default function TestRunner({
  type,
  testId,
  testName,
  attemptId,
  timeLimit,
  questions,
}: TestRunnerProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasSubmittedRef = useRef(false);
  const submitRef = useRef<(() => Promise<void>) | null>(null);
  const saveRef = useRef<((qi: number, a: number) => Promise<void>) | null>(null);

  const selectedAnswer = answers[currentIndex] ?? null;
  const hasAnyAnswer = Object.keys(answers).length > 0;

  const question = questions[currentIndex];

  // Update saveAnswer ref each render
  useEffect(() => {
    saveRef.current = async (qi: number, a: number) => {
      setSaving(true);
      try {
        const res = await fetch(`/api/attempts/${attemptId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question_index: qi, answer: a }),
        });
        if (!res.ok) {
          console.error('Failed to save answer');
        }
      } catch {
        console.error('Error saving answer');
      } finally {
        setSaving(false);
      }
    };
  });

  // Update submit ref each render
  useEffect(() => {
    submitRef.current = async () => {
      if (submitting || hasSubmittedRef.current) return;

      const unanswered = questions.length - Object.keys(answers).length;
      if (unanswered > 0 && timeLeft > 0) {
        if (!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) {
          return;
        }
      }

      setSubmitting(true);
      hasSubmittedRef.current = true;

      try {
        const res = await fetch(`/api/attempts/${attemptId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ completed: true }),
        });
        if (res.ok) {
          router.push(`/${type}/${testId}/results?attempt=${attemptId}`);
        } else {
          console.error('Failed to submit test');
          hasSubmittedRef.current = false;
        }
      } catch {
        console.error('Error submitting test');
        hasSubmittedRef.current = false;
      } finally {
        setSubmitting(false);
      }
    };
  });

  // Timer
  useEffect(() => {
    if (timeLeft <= 0 || submitting || hasSubmittedRef.current) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          submitRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // timeLeft intentionally excluded — functional setState avoids stale closure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitting]);

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = useCallback(
    (answerIndex: number) => {
      setAnswers((prev) => ({ ...prev, [currentIndex]: answerIndex }));
      saveRef.current?.(currentIndex, answerIndex);
    },
    [currentIndex],
  );

  const navigateTo = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentIndex(index);
    }
  };

  const handleSubmitClick = () => {
    submitRef.current?.();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">{testName}</h1>
          <p className="text-sm text-gray-500">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <div
          className={`rounded px-3 py-1 text-sm font-mono font-semibold ${
            timeLeft < 60 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Question area */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        {/* Renderer */}
        {question.type === 'verbal' && <VerbalRenderer question={question as VerbalQuestion} />}
        {question.type === 'numerical' && <NumericalRenderer question={question as NumericalQuestion} />}
        {question.type === 'inductive' && <AbstractRenderer question={question as AbstractQuestion} />}

        {/* Question text */}
        <p className="mt-4 font-medium text-gray-800">{question.question}</p>

        {/* Options */}
        {question.type === 'inductive' ? (
          <AbstractOptionsRenderer
            options={(question as AbstractQuestion).options}
            questionId={question.id}
            selectedIndex={selectedAnswer}
            onSelect={handleSelect}
          />
        ) : (
          <div className="mt-4 space-y-2">
            {question.options.map((option: string, i: number) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelect(i)}
                className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                  selectedAnswer === i
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-xs ${
                    selectedAnswer === i
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-gray-400 text-transparent'
                  }`}
                >
                  •
                </span>
                <span className="text-sm">{option}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => navigateTo(currentIndex - 1)}
          disabled={currentIndex === 0}
          className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ← Prev
        </button>

        {/* Question pills */}
        <div className="flex flex-wrap justify-center gap-1.5">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => navigateTo(i)}
              className={`flex h-8 w-8 items-center justify-center rounded text-xs font-medium transition-colors ${
                i === currentIndex
                  ? 'bg-indigo-600 text-white'
                  : answers[i] !== undefined
                    ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                    : 'border border-gray-300 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <button
          onClick={() => navigateTo(currentIndex + 1)}
          disabled={currentIndex === questions.length - 1}
          className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>

      {/* Submit */}
      <div className="mt-6 flex justify-end gap-3">
        {saving && <span className="self-center text-xs text-gray-400">Saving...</span>}
        <button
          onClick={handleSubmitClick}
          disabled={!hasAnyAnswer || submitting}
          className="rounded bg-red-600 px-6 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : 'Submit Test'}
        </button>
      </div>
    </div>
  );
}
