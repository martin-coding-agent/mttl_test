import type { AbstractCell } from '@/lib/types';
import { renderPatterns, renderShapeElement } from '@/components/renderers/abstract-helpers';

type AbstractOptionsRendererProps = {
  options: AbstractCell[];
  questionId: string;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
};

export default function AbstractOptionsRenderer({
  options,
  questionId,
  selectedIndex,
  onSelect,
}: AbstractOptionsRendererProps) {
  const cellSize = 64;
  return (
    <div className="mt-4">
      <div className="mb-2 text-sm font-medium text-gray-500">Options:</div>
      <div className="flex flex-wrap gap-3">
        {options.map((opt, i) => {
          const optId = `${questionId}-opt-${i}`;
          const isSelected = selectedIndex === i;
          return (
            <button
              key={optId}
              type="button"
              onClick={() => onSelect(i)}
              className={`flex flex-col items-center gap-1 rounded border-2 p-1 transition-colors ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-transparent hover:border-indigo-300'
              }`}
            >
              <svg width={cellSize} height={cellSize} className="rounded border border-gray-200 bg-white">
                {renderPatterns(optId)}
                <g>
                  {opt.elements.map((el, j) =>
                    renderShapeElement(el, cellSize / 2, cellSize / 2, `${optId}-el${j}`),
                  )}
                </g>
              </svg>
              <span className="text-xs text-gray-500">{String.fromCharCode(65 + i)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
