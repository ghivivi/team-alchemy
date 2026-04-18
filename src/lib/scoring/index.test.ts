import { describe, expect, it } from 'vitest';
import { MANAGER_VERSION } from './manager';
import { SOUL_VERSION } from './soul';
import { TEAM_VERSION } from './team';
import { getScorer, scorers } from './index';

describe('scoring registry', () => {
  it('espone esattamente i tre scorer: SOUL, TEAM, MANAGER', () => {
    expect(Object.keys(scorers).sort()).toEqual(['MANAGER', 'SOUL', 'TEAM']);
  });

  it('ogni scorer dichiara component coerente con la chiave', () => {
    for (const [key, scorer] of Object.entries(scorers)) {
      expect(scorer.component).toBe(key);
    }
  });

  it('le version riportate dal registry corrispondono a quelle dei singoli moduli', () => {
    expect(scorers.SOUL.version).toBe(SOUL_VERSION);
    expect(scorers.TEAM.version).toBe(TEAM_VERSION);
    expect(scorers.MANAGER.version).toBe(MANAGER_VERSION);
  });

  it('getScorer restituisce lo scorer giusto preservando il tipo', () => {
    expect(getScorer('SOUL')).toBe(scorers.SOUL);
    expect(getScorer('TEAM')).toBe(scorers.TEAM);
    expect(getScorer('MANAGER')).toBe(scorers.MANAGER);
  });
});
