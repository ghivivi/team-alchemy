'use client';

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import type { SoulCluster } from '@/lib/scoring';

const CLUSTER_LABEL: Record<SoulCluster, string> = {
  catalyst: 'Catalizzatori',
  guardian: 'Guardiani',
  blocked: 'Bloccati',
  solo: 'Solisti',
};

// Ordine fisso → Catalizzatori in alto, Guardiani a destra,
// Bloccati in basso, Solisti a sinistra (90° / 0° / 270° / 180°).
// Recharts dispone gli elementi a partire da startAngle in senso antiorario.
const ORDER: SoulCluster[] = ['catalyst', 'guardian', 'blocked', 'solo'];

export function SoulRadar({ breakdown }: { breakdown: Record<SoulCluster, number> }) {
  const data = ORDER.map((c) => ({
    cluster: CLUSTER_LABEL[c],
    value: breakdown[c],
    fullMark: 15,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="cluster" />
          <PolarRadiusAxis angle={90} domain={[0, 15]} tickCount={4} />
          <Radar
            name="Anime"
            dataKey="value"
            stroke="#0f172a"
            fill="#0f172a"
            fillOpacity={0.3}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
