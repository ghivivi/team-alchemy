import { describe, expect, it } from 'vitest';
import type { LikertAnswer } from './types';
import {
  TEAM_BANDS,
  TEAM_PILLARS,
  TEAM_QUESTIONS,
  TEAM_SCORE_GIFT,
  TEAM_VERSION,
  computeTeamScore,
  interpretTeamScore,
  teamScorer,
} from './team';

function answersAllEqual(value: LikertAnswer): Record<string, LikertAnswer> {
  return Object.fromEntries(TEAM_QUESTIONS.map((q) => [q.id, value]));
}

describe('team scoring — struttura', () => {
  it('ha esattamente 33 domande con id univoci e numeri 1..33', () => {
    expect(TEAM_QUESTIONS).toHaveLength(33);
    const ids = new Set(TEAM_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(33);
    const numbers = TEAM_QUESTIONS.map((q) => q.number).sort((a, b) => a - b);
    expect(numbers).toEqual(Array.from({ length: 33 }, (_, i) => i + 1));
  });

  it('ha 6 pilastri con pesi che sommano a 100', () => {
    expect(TEAM_PILLARS).toHaveLength(6);
    const sum = TEAM_PILLARS.reduce((acc, p) => acc + p.weightPct, 0);
    expect(sum).toBe(100);
  });

  it('le fasce coprono 1..100 senza buchi né overlap', () => {
    expect(TEAM_BANDS).toHaveLength(4);
    const sorted = [...TEAM_BANDS].sort((a, b) => a.range[0] - b.range[0]);
    expect(sorted[0]!.range[0]).toBe(1);
    expect(sorted.at(-1)!.range[1]).toBe(100);
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(sorted[i + 1]!.range[0]).toBe(sorted[i]!.range[1] + 1);
    }
  });
});

describe('team scoring — calcolo', () => {
  it('tutte risposte 0 → overall = 1 (regalo), fascia "Urgenza di iniziare"', () => {
    const result = computeTeamScore({ answers: answersAllEqual(0) });
    expect(result.overall).toBe(1);
    expect(result.band?.id).toBe('urgency');
    expect(result.version).toBe(TEAM_VERSION);
  });

  it('tutte risposte 3 → overall = 100, fascia "Ispirazione per l\u2019azienda"', () => {
    const result = computeTeamScore({ answers: answersAllEqual(3) });
    expect(result.overall).toBe(100);
    expect(result.band?.id).toBe('inspiration');
  });

  it('tutte risposte 1 → overall = 1 + 33 = 34, fascia "Lavorare sulle abitudini"', () => {
    const result = computeTeamScore({ answers: answersAllEqual(1) });
    expect(result.overall).toBe(34);
    expect(result.band?.id).toBe('habits');
  });

  it('tutte risposte 2 → overall = 1 + 66 = 67, fascia "Ottimizzare l\u2019efficacia"', () => {
    const result = computeTeamScore({ answers: answersAllEqual(2) });
    expect(result.overall).toBe(67);
    expect(result.band?.id).toBe('optimize');
  });

  it('breakdown contiene tutte le 33 risposte grezze per la UI azionabile', () => {
    const answers = answersAllEqual(2);
    answers['team.q1'] = 0;
    answers['team.q5'] = 1;
    const result = computeTeamScore({ answers });
    expect(Object.keys(result.breakdown)).toHaveLength(33);
    expect(result.breakdown['team.q1']).toBe(0);
    expect(result.breakdown['team.q5']).toBe(1);
    expect(result.breakdown['team.q2']).toBe(2);
  });

  it('formula: overall = 1 (gift) + somma delle 33 risposte', () => {
    const answers = answersAllEqual(2);
    const sum = Object.values(answers).reduce<number>((a, v) => a + v, 0);
    const result = computeTeamScore({ answers });
    expect(result.overall).toBe(TEAM_SCORE_GIFT + sum);
  });

  it('risposta mancante → throw', () => {
    const answers = answersAllEqual(1);
    delete answers['team.q17'];
    expect(() => computeTeamScore({ answers })).toThrow(/team\.q17/);
  });
});

describe('team scoring — fasce', () => {
  it.each([
    [1, 'urgency'],
    [33, 'urgency'],
    [34, 'habits'],
    [65, 'habits'],
    [66, 'optimize'],
    [82, 'optimize'],
    [83, 'inspiration'],
    [100, 'inspiration'],
  ])('score %i → fascia %s', (score, expectedId) => {
    expect(interpretTeamScore(score).id).toBe(expectedId);
  });

  it('score fuori range → throw', () => {
    expect(() => interpretTeamScore(0)).toThrow();
    expect(() => interpretTeamScore(101)).toThrow();
  });
});

describe('team scoring — registry', () => {
  it('teamScorer.compute delega a computeTeamScore', () => {
    const input = { answers: answersAllEqual(2) };
    expect(teamScorer.compute(input)).toEqual(computeTeamScore(input));
    expect(teamScorer.component).toBe('TEAM');
    expect(teamScorer.version).toBe(TEAM_VERSION);
  });
});
