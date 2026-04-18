import { managerScorer } from './manager';
import { soulScorer } from './soul';
import { teamScorer } from './team';
import type { ScoreComponent } from './types';

export const scorers = {
  SOUL: soulScorer,
  TEAM: teamScorer,
  MANAGER: managerScorer,
} as const;

// Sanity-check at compile time: le tre chiavi del registry corrispondono esattamente ai ScoreComponent.
type RegistryKeys = keyof typeof scorers;
const _registryKeysMatchComponents: ScoreComponent extends RegistryKeys
  ? RegistryKeys extends ScoreComponent
    ? true
    : false
  : false = true;
void _registryKeysMatchComponents;

export function getScorer<C extends ScoreComponent>(component: C): (typeof scorers)[C] {
  return scorers[component];
}

export * from './types';
export { SOUL_ITEMS, SOUL_VERSION, computeSoulScore, soulScorer } from './soul';
export type { SoulCluster, SoulInput } from './soul';
export {
  TEAM_BANDS,
  TEAM_PILLARS,
  TEAM_QUESTIONS,
  TEAM_SCORE_GIFT,
  TEAM_SCORE_RANGE,
  TEAM_VERSION,
  computeTeamScore,
  interpretTeamScore,
  teamScorer,
} from './team';
export type { TeamInput, TeamPillar, TeamPillarId, TeamQuestion } from './team';
export {
  MANAGER_BANDS,
  MANAGER_ITEMS,
  MANAGER_SCORE_RANGE,
  MANAGER_VERSION,
  computeManagerScore,
  interpretManagerScore,
  managerScorer,
} from './manager';
export type { ManagerInput, ManagerItem } from './manager';
