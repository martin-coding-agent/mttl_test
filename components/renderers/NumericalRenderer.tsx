import type { NumericalQuestion, ChartDataPoint } from '@/lib/types';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

type NumericalRendererProps = {
  question: NumericalQuestion;
};

const CHART_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

function renderText(content: string) {
  return (
    <div className="rounded border border-gray-200 bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
      {content}
    </div>
  );
}

function renderTable(caption: string | undefined, headers: string[], rows: (string | number)[][]) {
  const numericCols = headers.map((_, ci) =>
    rows.length > 0 && rows.every((row) => typeof row[ci] === 'number'),
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="mb-2 text-center text-sm font-medium text-gray-600">{caption}</caption>}
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                className={`border-b-2 border-gray-300 px-3 py-2 font-semibold text-gray-700 ${
                  numericCols[i] ? 'text-right tabular-nums' : 'text-left'
                }`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="hover:bg-gray-50">
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={`border-b border-gray-200 px-3 py-2 ${
                    numericCols[ci] ? 'tabular-nums text-right' : 'text-left'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function getSeriesKeys(data: ChartDataPoint[]): string[] {
  const keys = new Set<string>();
  for (const d of data) {
    for (const k of Object.keys(d)) {
      if (k !== 'label') keys.add(k);
    }
  }
  return Array.from(keys);
}

function renderChart(chartType: 'bar' | 'line' | 'pie', title: string | undefined, data: ChartDataPoint[]) {
  const seriesKeys = getSeriesKeys(data);

  return (
    <div>
      {title && <div className="mb-2 text-sm font-medium text-gray-600">{title}</div>}
      <ResponsiveContainer width="100%" height={280}>
        {chartType === 'bar' && (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Legend />
            {seriesKeys.map((key, i) => (
              <Bar key={key} dataKey={key} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </BarChart>
        )}
        {chartType === 'line' && (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Legend />
            {seriesKeys.map((key, i) => (
              <Line key={key} type="monotone" dataKey={key} stroke={CHART_COLORS[i % CHART_COLORS.length]} dot />
            ))}
          </LineChart>
        )}
        {chartType === 'pie' && (
          <PieChart>
            <Pie
              data={data}
              dataKey={seriesKeys[0]}
              nameKey="label"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {data.map((_entry, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export default function NumericalRenderer({ question }: NumericalRendererProps) {
  const { stimulus } = question;

  if (stimulus.kind === 'text') {
    return renderText(stimulus.content);
  }

  if (stimulus.kind === 'table') {
    return renderTable(stimulus.caption, stimulus.headers, stimulus.rows);
  }

  return renderChart(stimulus.chart_type, stimulus.title, stimulus.data);
}
