import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createTeamAction } from '@/app/_actions/teams';
import { getCurrentUser } from '@/lib/auth/current-user';

export const dynamic = 'force-dynamic';

export default async function NewTeamPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <main className="space-y-6">
      <header>
        <Link href="/" className="text-sm text-neutral-600 underline">
          ← Tutti i team
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">Nuovo team</h1>
        <p className="text-neutral-600">
          Diventerai owner del team e potrai aggiungere rilevamenti su Anime,
          Team score e Manager score.
        </p>
      </header>

      <form action={createTeamAction} className="max-w-md space-y-4">
        <label className="block">
          <span className="block text-sm font-medium">Nome del team</span>
          <input
            name="name"
            required
            minLength={2}
            maxLength={200}
            className="mt-1 w-full rounded border px-3 py-2"
            placeholder="es. Squadra Alpha"
          />
        </label>
        <button
          type="submit"
          className="rounded bg-neutral-900 px-4 py-2 text-white"
        >
          Crea team
        </button>
      </form>
    </main>
  );
}
