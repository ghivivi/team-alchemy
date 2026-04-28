'use server';

import { redirect } from 'next/navigation';
import { requireCurrentUser } from '@/lib/auth/current-user';
import { createTeam } from '@/lib/db/teams';

export async function createTeamAction(formData: FormData) {
  const user = await requireCurrentUser();
  const name = String(formData.get('name') ?? '').trim();

  if (name.length < 2 || name.length > 200) {
    throw new Error('Il nome del team deve avere fra 2 e 200 caratteri');
  }

  const team = await createTeam({ name, ownerUserId: user.id });
  redirect(`/teams/${team.id}`);
}
