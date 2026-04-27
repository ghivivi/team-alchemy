import { prisma } from './client';

/**
 * Tutte le funzioni in questo modulo applicano il filtro `ownerUserId` —
 * non esiste un'API per leggere/modificare team altrui. Centralizzando qui
 * l'ownership si evita di dimenticarsene nei call site.
 */

export async function listTeamsForOwner(ownerUserId: string) {
  return prisma.team.findMany({
    where: { ownerUserId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getTeamForOwner(teamId: string, ownerUserId: string) {
  return prisma.team.findFirst({
    where: { id: teamId, ownerUserId },
  });
}

export async function createTeam(input: { name: string; ownerUserId: string }) {
  return prisma.team.create({
    data: { name: input.name.trim(), ownerUserId: input.ownerUserId },
  });
}

export async function deleteTeamForOwner(teamId: string, ownerUserId: string) {
  const result = await prisma.team.deleteMany({
    where: { id: teamId, ownerUserId },
  });
  return result.count === 1;
}
