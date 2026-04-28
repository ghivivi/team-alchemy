'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SoulCluster } from '@/lib/scoring';

const CLUSTER_LABEL: Record<SoulCluster, string> = {
  catalyst: 'Catalizzatori',
  guardian: 'Guardiani',
  blocked: 'Bloccati',
  solo: 'Solisti',
};

const CLUSTER_COLOR: Record<SoulCluster, string> = {
  catalyst: '#16a34a',
  guardian: '#2563eb',
  blocked: '#dc2626',
  solo: '#a16207',
};

export type SoulTrendPoint = {
  date: string;
} & Record<SoulCluster, number>;

export function SoulTrend({ data }: { data: SoulTrendPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[0, 15]} />
          <Tooltip />
          <Legend />
          {(['catalyst', 'guardian', 'blocked', 'solo'] as SoulCluster[]).map((c) => (
            <Line
              key={c}
              type="monotone"
              dataKey={c}
              name={CLUSTER_LABEL[c]}
              stroke={CLUSTER_COLOR[c]}
              dot
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
