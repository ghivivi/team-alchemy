'use server';

import { redirect } from 'next/navigation';
import { requireCurrentUser } from '@/lib/auth/current-user';
import { recordMeasurement } from '@/lib/db/measurements';
import {
  MANAGER_ITEMS,
  SOUL_ITEMS,
  TEAM_QUESTIONS,
  isValidLikert,
  type LikertAnswer,
  type ScoreComponent,
} from '@/lib/scoring';
import { isComponent } from '@/lib/measurements/parse';

function readAnswers(formData: FormData, ids: readonly string[]): Record<string, LikertAnswer> {
  const out: Record<string, LikertAnswer> = {};
  for (const id of ids) {
    const raw = formData.get(id);
    const num = raw === null ? Number.NaN : Number(raw);
    if (!isValidLikert(num)) {
      throw new Error(`Risposta mancante o non valida per "${id}"`);
    }
    out[id] = num;
  }
  return out;
}

export async function recordMeasurementAction(formData: FormData) {
  const user = await requireCurrentUser();

  const teamId = String(formData.get('teamId') ?? '');
  const componentRaw = String(formData.get('component') ?? '');
  if (!teamId) throw new Error('teamId mancante');
  if (!isComponent(componentRaw)) throw new Error(`Componente non valido: ${componentRaw}`);
  const component: ScoreComponent = componentRaw;

  const ids =
    component === 'SOUL'
      ? SOUL_ITEMS.map((i) => i.id)
      : component === 'TEAM'
        ? TEAM_QUESTIONS.map((q) => q.id)
        : MANAGER_ITEMS.map((i) => i.id);

  const answers = readAnswers(formData, ids);

  await recordMeasurement({
    teamId,
    ownerUserId: user.id,
    createdByUserId: user.id,
    component,
    rawInput: { answers },
  });

  redirect(`/teams/${teamId}`);
}
