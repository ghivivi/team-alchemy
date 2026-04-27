import { Prisma } from '@prisma/client';
import { getScorer, type ScoreComponent, type ScoreResult } from '@/lib/scoring';
import type { ManagerInput } from '@/lib/scoring/manager';
import type { SoulInput } from '@/lib/scoring/soul';
import type { TeamInput } from '@/lib/scoring/team';
import { prisma } from './client';
import { getTeamForOwner } from './teams';

/**
 * Le tabelle SQL Server non hanno un tipo Json nativo: rawData e breakdown
 * sono salvati come NVARCHAR(MAX) e (de)serializzati qui.
 */

export type ComponentInput = {
  SOUL: SoulInput;
  TEAM: TeamInput;
  MANAGER: ManagerInput;
};

export type RecordMeasurementInput<C extends ScoreComponent> = {
  teamId: string;
  ownerUserId: string;
  createdByUserId: string;
  component: C;
  rawInput: ComponentInput[C];
};

export class TeamNotFoundError extends Error {
  constructor() {
    super('Team non trovato o non di proprietà dell’utente');
  }
}

export async function recordMeasurement<C extends ScoreComponent>(
  input: RecordMeasurementInput<C>,
) {
  const team = await getTeamForOwner(input.teamId, input.ownerUserId);
  if (!team) throw new TeamNotFoundError();

  const scorer = getScorer(input.component);
  const result: ScoreResult = scorer.compute(input.rawInput as never);

  return prisma.measurement.create({
    data: {
      teamId: team.id,
      component: input.component,
      createdByUserId: input.createdByUserId,
      rawData: JSON.stringify(input.rawInput),
      score: result.overall === undefined ? null : new Prisma.Decimal(result.overall),
      breakdown: JSON.stringify(result.breakdown),
      scoringVersion: result.version,
    },
  });
}

export async function listMeasurementsForTeam(
  teamId: string,
  ownerUserId: string,
  component?: ScoreComponent,
) {
  const team = await getTeamForOwner(teamId, ownerUserId);
  if (!team) throw new TeamNotFoundError();

  return prisma.measurement.findMany({
    where: { teamId, ...(component ? { component } : {}) },
    orderBy: { takenAt: 'asc' },
  });
}
