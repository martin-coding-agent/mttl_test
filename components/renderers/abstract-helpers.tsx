import React from 'react';
import type {
  ShapeElement,
  ShapeKind,
  ColorKind,
  SizeKind,
  PositionKind,
} from '@/lib/types';

// ─── Constants ───────────────────────────────────────────────────────────────

const CELL_SIZE = 80;
const SIZE_SCALE: Record<SizeKind, number> = { small: 0.4, medium: 0.65, large: 0.9 };
const COLOR_MAP: Record<ColorKind, string> = { black: '#111827', white: '#ffffff', gray: '#9ca3af' };

const POSITION_OFFSET: Record<PositionKind, [number, number]> = {
  center: [0, 0],
  top: [0, -0.3],
  bottom: [0, 0.3],
  left: [-0.3, 0],
  right: [0.3, 0],
  'top-left': [-0.3, -0.3],
  'top-right': [0.3, -0.3],
  'bottom-left': [-0.3, 0.3],
  'bottom-right': [0.3, 0.3],
};

// ─── Fill helpers ─────────────────────────────────────────────────────────────

function solidFill(color: string) {
  return { fill: color, stroke: undefined };
}

function outlineFill(color: string) {
  return { fill: 'none', stroke: color };
}

function hatchedId(id: string) {
  return `hatch-${id}`;
}

function dottedId(id: string) {
  return `dots-${id}`;
}

// ─── Pattern definitions ─────────────────────────────────────────────────────

export function renderPatterns(cellIndex: string) {
  return (
    <defs>
      <pattern id={hatchedId(cellIndex)} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#374151" strokeWidth="1.5" />
      </pattern>
      <pattern id={dottedId(cellIndex)} width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.2" fill="#374151" />
      </pattern>
    </defs>
  );
}

// ─── Shape rendering ──────────────────────────────────────────────────────────

function getShapePoints(shape: ShapeKind, sides: number | undefined, r: number): string | null {
  if (shape === 'polygon' && sides !== undefined && sides >= 3) {
    const pts: string[] = [];
    for (let i = 0; i < sides; i++) {
      const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
      pts.push(`${(r * Math.cos(angle)).toFixed(2)},${(r * Math.sin(angle)).toFixed(2)}`);
    }
    return pts.join(' ');
  }

  if (shape === 'square') {
    const s = r * 0.85;
    return `${-s},${-s} ${s},${-s} ${s},${s} ${-s},${s}`;
  }

  if (shape === 'triangle') {
    return `0,${-r} ${r},${r} ${-r},${r}`;
  }

  if (shape === 'diamond') {
    return `0,${-r} ${r},0 0,${r} ${-r},0`;
  }

  return null;
}

export function renderShapeElement(el: ShapeElement, cx: number, cy: number, cellId: string): React.ReactElement | null {
  const scale = SIZE_SCALE[el.size];
  const r = (CELL_SIZE / 2) * scale;
  const [ox, oy] = POSITION_OFFSET[el.position ?? 'center'];
  const ex = cx + ox * (CELL_SIZE / 2);
  const ey = cy + oy * (CELL_SIZE / 2);
  const color = COLOR_MAP[el.color ?? 'black'];
  const rotation = el.rotation ?? 0;
  const key = `${cellId}-${el.shape}-${ex}-${ey}`;

  const transform = rotation !== 0 ? `rotate(${rotation}, ${ex}, ${ey})` : undefined;

  let fillColor: string | undefined;
  let strokeColor: string | undefined;
  let fillUrl: string | undefined;

  if (el.fill === 'solid') {
    ({ fill: fillColor, stroke: strokeColor } = solidFill(color));
  } else if (el.fill === 'outline') {
    ({ fill: fillColor, stroke: strokeColor } = outlineFill(color));
  } else if (el.fill === 'hatched') {
    fillUrl = `url(#${hatchedId(cellId)})`;
    strokeColor = color;
  } else {
    fillUrl = `url(#${dottedId(cellId)})`;
    strokeColor = color;
  }

  const common = {
    key,
    transform,
    fill: fillUrl ?? fillColor,
    stroke: strokeColor,
    strokeWidth: el.fill === 'outline' ? 2 : 1.5,
  };

  if (el.shape === 'circle') {
    return <circle cx={ex} cy={ey} r={r} {...common} />;
  }

  if (el.shape === 'line') {
    return (
      <line
        key={key}
        x1={ex - r}
        y1={ey}
        x2={ex + r}
        y2={ey}
        stroke={strokeColor ?? color}
        strokeWidth={2}
        transform={transform}
      />
    );
  }

  if (el.shape === 'cross') {
    const t = r * 0.25;
    return (
      <g key={key} transform={transform}>
        <rect x={ex - t} y={ey - r} width={t * 2} height={r * 2} fill={fillUrl ?? fillColor} stroke={strokeColor} strokeWidth={1.5} />
        <rect x={ex - r} y={ey - t} width={r * 2} height={t * 2} fill={fillUrl ?? fillColor} stroke={strokeColor} strokeWidth={1.5} />
      </g>
    );
  }

  if (el.shape === 'arrow') {
    const pts = `${ex - r},${ey + r * 0.5} ${ex + r * 0.3},${ey + r * 0.5} ${ex + r * 0.3},${ey + r} ${ex + r},${ey} ${ex + r * 0.3},${ey - r} ${ex + r * 0.3},${ey - r * 0.5} ${ex - r},${ey - r * 0.5}`;
    return <polygon points={pts} {...common} />;
  }

  const points = getShapePoints(el.shape, el.sides, r);
  if (points) {
    return <polygon points={points} {...common} transform={transform ? `${transform} translate(${ex}, ${ey})` : `translate(${ex}, ${ey})`} />;
  }

  return null;
}
