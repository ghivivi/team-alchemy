import { describe, expect, it } from 'vitest';
import type { LikertAnswer } from './types';
import { SOUL_ITEMS, SOUL_VERSION, computeSoulScore, soulScorer } from './soul';

function answersAllEqual(value: LikertAnswer): Record<string, LikertAnswer> {
  return Object.fromEntries(SOUL_ITEMS.map((i) => [i.id, value]));
}

function answersByCluster(perCluster: {
  blocked: LikertAnswer[];
  solo: LikertAnswer[];
  guardian: LikertAnswer[];
  catalyst: LikertAnswer[];
}): Record<string, LikertAnswer> {
  const out: Record<string, LikertAnswer> = {};
  for (const item of SOUL_ITEMS) {
    const bucket = perCluster[item.cluster];
    const indexWithinCluster = Number(item.id.split('.').pop()) - 1;
    const value = bucket[indexWithinCluster];
    if (value === undefined) throw new Error(`Test setup: nessun valore per ${item.id}`);
    out[item.id] = value;
  }
  return out;
}

describe('soul scoring', () => {
  it('ha esattamente 20 item, 5 per ciascuno dei 4 cluster', () => {
    expect(SOUL_ITEMS).toHaveLength(20);
    const counts = { blocked: 0, solo: 0, guardian: 0, catalyst: 0 };
    for (const item of SOUL_ITEMS) counts[item.cluster]++;
    expect(counts).toEqual({ blocked: 5, solo: 5, guardian: 5, catalyst: 5 });
  });

  it('tutti gli id sono unici', () => {
    const ids = new Set(SOUL_ITEMS.map((i) => i.id));
    expect(ids.size).toBe(SOUL_ITEMS.length);
  });

  it('tutte risposte 0 → tutti cluster a 0, nessun overall, version corretta', () => {
    const result = computeSoulScore({ answers: answersAllEqual(0) });
    expect(result.breakdown).toEqual({ blocked: 0, solo: 0, guardian: 0, catalyst: 0 });
    expect(result.overall).toBeUndefined();
    expect(result.version).toBe(SOUL_VERSION);
    expect(result.band).toBeUndefined();
  });

  it('tutte risposte 3 → tutti cluster al massimo 15', () => {
    const result = computeSoulScore({ answers: answersAllEqual(3) });
    expect(result.breakdown).toEqual({ blocked: 15, solo: 15, guardian: 15, catalyst: 15 });
  });

  it('esempio dal libro: Bloccati 3, Solisti 12, Catalizzatori 9, Guardiani 4', () => {
    const answers = answersByCluster({
      blocked: [1, 1, 1, 0, 0], // 3
      solo: [3, 3, 3, 2, 1], // 12
      guardian: [1, 1, 1, 1, 0], // 4
      catalyst: [2, 2, 2, 2, 1], // 9
    });
    const result = computeSoulScore({ answers });
    expect(result.breakdown).toEqual({ blocked: 3, solo: 12, guardian: 4, catalyst: 9 });
  });

  it('ogni cluster resta nel range 0-15', () => {
    const answers = answersAllEqual(3);
    const result = computeSoulScore({ answers });
    for (const v of Object.values(result.breakdown)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(15);
    }
  });

  it('risposta mancante → throw', () => {
    const answers = answersAllEqual(2);
    delete answers['soul.blocked.3'];
    expect(() => computeSoulScore({ answers })).toThrow(/soul\.blocked\.3/);
  });

  it('risposta non valida (4) → throw', () => {
    const answers = answersAllEqual(2) as Record<string, number>;
    answers['soul.catalyst.1'] = 4;
    expect(() => computeSoulScore({ answers: answers as Record<string, LikertAnswer> })).toThrow();
  });

  it('registry scorer.compute delega a computeSoulScore', () => {
    const input = { answers: answersAllEqual(1) };
    expect(soulScorer.compute(input)).toEqual(computeSoulScore(input));
    expect(soulScorer.component).toBe('SOUL');
    expect(soulScorer.version).toBe(SOUL_VERSION);
  });
});
