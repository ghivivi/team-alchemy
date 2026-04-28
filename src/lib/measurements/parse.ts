import type { Measurement } from '@prisma/client';
import {
  interpretManagerScore,
  interpretTeamScore,
  type LikertAnswer,
  type ScoreBand,
  type ScoreComponent,
  type SoulCluster,
} from '@/lib/scoring';

/**
 * Adattatori che ricostruiscono il dominio dai record DB. Il provider
 * SQL Server salva rawData/breakdown come stringhe JSON e component come
 * NVarChar(20): qui li riportiamo a tipi tipizzati.
 */

export type ParsedSoul = {
  id: string;
  takenAt: Date;
  cluster: Record<SoulCluster, number>;
};

export type ParsedTeam = {
  id: string;
  takenAt: Date;
  overall: number;
  band: ScoreBand;
  answers: Record<string, LikertAnswer>;
};

export type ParsedManager = {
  id: string;
  takenAt: Date;
  overall: number;
  band: ScoreBand;
  answers: Record<string, LikertAnswer>;
};

function parseAnswers(raw: string): Record<string, LikertAnswer> {
  const data = JSON.parse(raw) as { answers: Record<string, LikertAnswer> };
  return data.answers;
}

export function isComponent(value: string): value is ScoreComponent {
  return value === 'SOUL' || value === 'TEAM' || value === 'MANAGER';
}

export function parseSoulMeasurement(m: Measurement): ParsedSoul {
  const breakdown = JSON.parse(m.breakdown) as Record<SoulCluster, number>;
  return { id: m.id, takenAt: m.takenAt, cluster: breakdown };
}

export function parseTeamMeasurement(m: Measurement): ParsedTeam {
  if (m.score === null) throw new Error(`Team measurement ${m.id} privo di overall`);
  const overall = Number(m.score.toString());
  return {
    id: m.id,
    takenAt: m.takenAt,
    overall,
    band: interpretTeamScore(overall),
    answers: parseAnswers(m.rawData),
  };
}

export function parseManagerMeasurement(m: Measurement): ParsedManager {
  if (m.score === null) throw new Error(`Manager measurement ${m.id} privo di overall`);
  const overall = Number(m.score.toString());
  return {
    id: m.id,
    takenAt: m.takenAt,
    overall,
    band: interpretManagerScore(overall),
    answers: parseAnswers(m.rawData),
  };
}
