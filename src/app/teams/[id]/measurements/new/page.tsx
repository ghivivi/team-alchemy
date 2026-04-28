import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ManagerForm } from '@/components/forms/ManagerForm';
import { SoulForm } from '@/components/forms/SoulForm';
import { TeamForm } from '@/components/forms/TeamForm';
import { getCurrentUser } from '@/lib/auth/current-user';
import { getTeamForOwner } from '@/lib/db/teams';
import { isComponent } from '@/lib/measurements/parse';

export const dynamic = 'force-dynamic';

const TITLE: Record<'SOUL' | 'TEAM' | 'MANAGER', string> = {
  SOUL: 'Anime del team',
  TEAM: 'Team score',
  MANAGER: 'Manager score',
};

type PageParams = { id: string };
type PageSearch = { component?: string };

export default async function NewMeasurementPage({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<PageSearch>;
}) {
  const { id } = await params;
  const { component: componentParam } = await searchParams;

  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const team = await getTeamForOwner(id, user.id);
  if (!team) notFound();

  if (!componentParam || !isComponent(componentParam)) {
    redirect(`/teams/${id}`);
  }

  const component = componentParam;

  return (
    <main className="space-y-6">
      <header>
        <Link href={`/teams/${id}`} className="text-sm text-neutral-600 underline">
          ← {team.name}
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">
          Nuovo rilevamento — {TITLE[component]}
        </h1>
      </header>

      {component === 'SOUL' && <SoulForm teamId={team.id} />}
      {component === 'TEAM' && <TeamForm teamId={team.id} />}
      {component === 'MANAGER' && <ManagerForm teamId={team.id} />}
    </main>
  );
}
