import React from 'react';
import type {
  AbstractQuestion,
  AbstractCell,
} from '@/lib/types';
import { renderPatterns, renderShapeElement } from './abstract-helpers';

type AbstractRendererProps = {
  question: AbstractQuestion;
};

// ─── Constants ───────────────────────────────────────────────────────────────

const CELL_SIZE = 80;

// ─── Cell rendering ───────────────────────────────────────────────────────────

function renderCell(
  cell: AbstractCell,
  rowIndex: number,
  colIndex: number,
  cellId: string,
) {
  const x = colIndex * CELL_SIZE + CELL_SIZE / 2;
  const y = rowIndex * CELL_SIZE + CELL_SIZE / 2;

  return (
    <g key={cellId}>
      {cell.elements.map((el, i) => renderShapeElement(el, x, y, `${cellId}-el${i}`))}
    </g>
  );
}

function renderBlankCell(rowIndex: number, colIndex: number, cellId: string) {
  const x = colIndex * CELL_SIZE + CELL_SIZE / 2;
  const y = rowIndex * CELL_SIZE + CELL_SIZE / 2;
  return (
    <text
      key={cellId}
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={28}
      fontWeight="bold"
      fill="#6b7280"
    >
      ?
    </text>
  );
}

// ─── Matrix layout ────────────────────────────────────────────────────────────

function renderMatrix(matrix: NonNullable<AbstractQuestion['matrix']>, questionId: string) {
  const gridSize = 3;
  const cellMap = new Map<string, AbstractCell>();
  for (const cell of matrix.cells) {
    cellMap.set(`${cell.position[0]},${cell.position[1]}`, cell);
  }

  const [blankRow, blankCol] = matrix.blank_position;
  const size = gridSize * CELL_SIZE;

  const rows: React.ReactElement[] = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const cellId = `${questionId}-cell-${r}-${c}`;
      if (r === blankRow && c === blankCol) {
        rows.push(renderBlankCell(r, c, cellId));
      } else {
        const cell = cellMap.get(`${r},${c}`);
        if (cell) {
          rows.push(renderCell(cell, r, c, cellId));
        }
      }
    }
  }

  const gridLines: React.ReactElement[] = [];
  for (let i = 0; i <= gridSize; i++) {
    const pos = i * CELL_SIZE;
    gridLines.push(<line key={`vl-${i}`} x1={pos} y1={0} x2={pos} y2={size} stroke="#d1d5db" strokeWidth={1} />);
    gridLines.push(<line key={`hl-${i}`} x1={0} y1={pos} x2={size} y2={pos} stroke="#d1d5db" strokeWidth={1} />);
  }

  return (
    <svg width={size} height={size} className="rounded border border-gray-200 bg-white">
      {renderPatterns(questionId)}
      {gridLines}
      {rows}
    </svg>
  );
}

// ─── Sequence layout ─────────────────────────────────────────────────────────

function renderSequence(sequence: NonNullable<AbstractQuestion['sequence']>, questionId: string) {
  const totalItems = sequence.items.length + 1;
  const size = totalItems * CELL_SIZE;

  const cells: React.ReactElement[] = [];

  for (let i = 0; i < totalItems; i++) {
    const cellId = `${questionId}-seq-${i}`;
    if (i === sequence.blank_index) {
      cells.push(renderBlankCell(0, i, cellId));
    } else {
      const itemIndex = i < sequence.blank_index ? i : i - 1;
      const cell = sequence.items[itemIndex];
      if (cell) {
        cells.push(renderCell(cell, 0, i, cellId));
      }
    }
  }

  const gridLines: React.ReactElement[] = [];
  for (let i = 0; i <= totalItems; i++) {
    const pos = i * CELL_SIZE;
    gridLines.push(<line key={`vl-${i}`} x1={pos} y1={0} x2={pos} y2={CELL_SIZE} stroke="#d1d5db" strokeWidth={1} />);
  }
  gridLines.push(<line key="hl-top" x1={0} y1={0} x2={size} y2={0} stroke="#d1d5db" strokeWidth={1} />);
  gridLines.push(<line key="hl-bot" x1={0} y1={CELL_SIZE} x2={size} y2={CELL_SIZE} stroke="#d1d5db" strokeWidth={1} />);

  return (
    <svg width={size} height={CELL_SIZE} className="rounded border border-gray-200 bg-white">
      {renderPatterns(questionId)}
      {gridLines}
      {cells}
    </svg>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function AbstractRenderer({ question }: AbstractRendererProps) {
  return (
    <div>
      {question.format === 'matrix' && question.matrix
        ? renderMatrix(question.matrix, question.id)
        : question.format === 'sequence' && question.sequence
          ? renderSequence(question.sequence, question.id)
          : null}
    </div>
  );
}
