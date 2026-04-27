import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth/current-user';
import { listTeamsForOwner } from '@/lib/db/teams';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <main className="space-y-4">
        <h1 className="text-3xl font-semibold">Team Alchemy</h1>
        <p className="text-neutral-700">
          Misura le performance del tuo team su tre componenti indipendenti:
          Anime del team, Team score, Manager score.
        </p>
        <Link
          href="/login"
          className="inline-block rounded bg-neutral-900 px-4 py-2 text-white"
        >
          Accedi
        </Link>
      </main>
    );
  }

  const teams = await listTeamsForOwner(user.id);

  return (
    <main className="space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">I tuoi team</h1>
        <div className="flex items-center gap-3 text-sm text-neutral-600">
          <span>{user.name}</span>
          <Link href="/logout" className="underline">Esci</Link>
        </div>
      </header>

      {teams.length === 0 ? (
        <p className="text-neutral-700">
          Non hai ancora creato nessun team.{' '}
          <Link href="/teams/new" className="underline">Crea il primo</Link>.
        </p>
      ) : (
        <ul className="divide-y rounded border bg-white">
          {teams.map((t) => (
            <li key={t.id} className="flex items-center justify-between p-4">
              <Link href={`/teams/${t.id}`} className="font-medium underline">
                {t.name}
              </Link>
              <span className="text-xs text-neutral-500">
                creato {t.createdAt.toLocaleDateString('it-IT')}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Link
        href="/teams/new"
        className="inline-block rounded bg-neutral-900 px-4 py-2 text-white"
      >
        Nuovo team
      </Link>
    </main>
  );
}
