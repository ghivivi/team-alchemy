export type ScoreComponent = 'SOUL' | 'TEAM' | 'MANAGER';

export type LikertAnswer = 0 | 1 | 2 | 3;

export const LIKERT_LABELS: Record<LikertAnswer, string> = {
  0: 'Opportunità in vista',
  1: 'Lavori in corso',
  2: 'Abitudine consolidata',
  3: 'Punto di forza',
};

export type ScoreBand = {
  id: string;
  label: string;
  color: string;
  range: readonly [number, number];
  description: string;
  actions: string;
};

export type ScoreResult = {
  overall?: number;
  breakdown: Record<string, number>;
  band?: ScoreBand;
  version: string;
};

export type Scorer<TInput> = {
  component: ScoreComponent;
  version: string;
  compute: (input: TInput) => ScoreResult;
};

export function isValidLikert(value: unknown): value is LikertAnswer {
  return value === 0 || value === 1 || value === 2 || value === 3;
}
