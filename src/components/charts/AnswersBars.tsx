'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type AnswerBar = { id: string; label: string; value: number };

const COLOR_BY_VALUE: Record<number, string> = {
  0: '#dc2626',
  1: '#f59e0b',
  2: '#16a34a',
  3: '#1d4ed8',
};

export function AnswersBars({ data, max = 3 }: { data: AnswerBar[]; max?: number }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" hide />
          <YAxis domain={[0, max]} ticks={[0, 1, 2, 3]} />
          <Tooltip />
          <Bar dataKey="value">
            {data.map((d) => (
              <Cell key={d.id} fill={COLOR_BY_VALUE[d.value] ?? '#64748b'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
