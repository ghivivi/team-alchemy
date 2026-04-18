import { describe, expect, it } from 'vitest';
import type { LikertAnswer } from './types';
import {
  MANAGER_BANDS,
  MANAGER_ITEMS,
  MANAGER_VERSION,
  computeManagerScore,
  interpretManagerScore,
  managerScorer,
} from './manager';

function answersAllEqual(value: LikertAnswer): Record<string, LikertAnswer> {
  return Object.fromEntries(MANAGER_ITEMS.map((i) => [i.id, value]));
}

describe('manager scoring — struttura', () => {
  it('ha esattamente 10 affermazioni con id univoci e numeri 1..10', () => {
    expect(MANAGER_ITEMS).toHaveLength(10);
    const ids = new Set(MANAGER_ITEMS.map((i) => i.id));
    expect(ids.size).toBe(10);
    const numbers = MANAGER_ITEMS.map((i) => i.number).sort((a, b) => a - b);
    expect(numbers).toEqual(Array.from({ length: 10 }, (_, i) => i + 1));
  });

  it('le 4 fasce coprono 0..30 senza buchi né overlap', () => {
    expect(MANAGER_BANDS).toHaveLength(4);
    const sorted = [...MANAGER_BANDS].sort((a, b) => a.range[0] - b.range[0]);
    expect(sorted[0]!.range[0]).toBe(0);
    expect(sorted.at(-1)!.range[1]).toBe(30);
    for (let i = 0; i < sorted.length - 1; i++) {
      expect(sorted[i + 1]!.range[0]).toBe(sorted[i]!.range[1] + 1);
    }
  });
});

describe('manager scoring — calcolo', () => {
  it('tutte risposte 0 → overall = 0, fascia "reattivo"', () => {
    const result = computeManagerScore({ answers: answersAllEqual(0) });
    expect(result.overall).toBe(0);
    expect(result.band?.id).toBe('reactive');
    expect(result.version).toBe(MANAGER_VERSION);
  });

  it('tutte risposte 3 → overall = 30, fascia "che funziona"', () => {
    const result = computeManagerScore({ answers: answersAllEqual(3) });
    expect(result.overall).toBe(30);
    expect(result.band?.id).toBe('thriving');
  });

  it('tutte risposte 1 → overall = 10, fascia "reattivo" (limite superiore della banda 0-12)', () => {
    const result = computeManagerScore({ answers: answersAllEqual(1) });
    expect(result.overall).toBe(10);
    expect(result.band?.id).toBe('reactive');
  });

  it('tutte risposte 2 → overall = 20, fascia "funzionale"', () => {
    const result = computeManagerScore({ answers: answersAllEqual(2) });
    expect(result.overall).toBe(20);
    expect(result.band?.id).toBe('functional');
  });

  it('breakdown contiene tutte le 10 risposte grezze', () => {
    const answers = answersAllEqual(2);
    answers['manager.3'] = 0;
    answers['manager.7'] = 1;
    const result = computeManagerScore({ answers });
    expect(Object.keys(result.breakdown)).toHaveLength(10);
    expect(result.breakdown['manager.3']).toBe(0);
    expect(result.breakdown['manager.7']).toBe(1);
    expect(result.breakdown['manager.1']).toBe(2);
  });

  it('formula: overall = somma diretta delle 10 risposte (nessun bonus gift)', () => {
    const answers = answersAllEqual(2);
    const sum = Object.values(answers).reduce<number>((a, v) => a + v, 0);
    const result = computeManagerScore({ answers });
    expect(result.overall).toBe(sum);
  });

  it('risposta mancante → throw', () => {
    const answers = answersAllEqual(2);
    delete answers['manager.4'];
    expect(() => computeManagerScore({ answers })).toThrow(/manager\.4/);
  });
});

describe('manager scoring — fasce', () => {
  it.each([
    [0, 'reactive'],
    [12, 'reactive'],
    [13, 'evolving'],
    [18, 'evolving'],
    [19, 'functional'],
    [24, 'functional'],
    [25, 'thriving'],
    [30, 'thriving'],
  ])('score %i → fascia %s', (score, expectedId) => {
    expect(interpretManagerScore(score).id).toBe(expectedId);
  });

  it('score fuori range → throw', () => {
    expect(() => interpretManagerScore(-1)).toThrow();
    expect(() => interpretManagerScore(31)).toThrow();
  });
});

describe('manager scoring — registry', () => {
  it('managerScorer.compute delega a computeManagerScore', () => {
    const input = { answers: answersAllEqual(2) };
    expect(managerScorer.compute(input)).toEqual(computeManagerScore(input));
    expect(managerScorer.component).toBe('MANAGER');
    expect(managerScorer.version).toBe(MANAGER_VERSION);
  });
});
