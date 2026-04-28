'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TEAM_BANDS } from '@/lib/scoring';

export type TeamTrendPoint = { date: string; score: number };

export function TeamTrend({ data }: { data: TeamTrendPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[1, 100]} />
          <Tooltip />
          {TEAM_BANDS.map((b) => (
            <ReferenceArea
              key={b.id}
              y1={b.range[0]}
              y2={b.range[1]}
              fill={b.color}
              fillOpacity={0.08}
              ifOverflow="extendDomain"
            />
          ))}
          <Line type="monotone" dataKey="score" stroke="#0f172a" strokeWidth={2} dot />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
