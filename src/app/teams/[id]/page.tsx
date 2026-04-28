import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AnswersBars, type AnswerBar } from '@/components/charts/AnswersBars';
import { ManagerTrend } from '@/components/charts/ManagerTrend';
import { SoulRadar } from '@/components/charts/SoulRadar';
import { SoulTrend, type SoulTrendPoint } from '@/components/charts/SoulTrend';
import { TeamTrend } from '@/components/charts/TeamTrend';
import { getCurrentUser } from '@/lib/auth/current-user';
import { listMeasurementsForTeam } from '@/lib/db/measurements';
import { getTeamForOwner } from '@/lib/db/teams';
import {
  parseManagerMeasurement,
  parseSoulMeasurement,
  parseTeamMeasurement,
  type ParsedManager,
  type ParsedSoul,
  type ParsedTeam,
} from '@/lib/measurements/parse';
import { MANAGER_ITEMS, TEAM_QUESTIONS, type LikertAnswer } from '@/lib/scoring';

export const dynamic = 'force-dynamic';

function fmt(date: Date) {
  return date.toLocaleDateString('it-IT', { year: 'numeric', month: 'short', day: '2-digit' });
}

function daysSince(date: Date) {
  return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
}

type TeamPageParams = { id: string };

export default async function TeamPage({ params }: { params: Promise<TeamPageParams> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const team = await getTeamForOwner(id, user.id);
  if (!team) notFound();

  const [souls, teams, managers] = await Promise.all([
    listMeasurementsForTeam(id, user.id, 'SOUL'),
    listMeasurementsForTeam(id, user.id, 'TEAM'),
    listMeasurementsForTeam(id, user.id, 'MANAGER'),
  ]);

  const soulHistory = souls.map(parseSoulMeasurement);
  const teamHistory = teams.map(parseTeamMeasurement);
  const managerHistory = managers.map(parseManagerMeasurement);

  return (
    <main className="space-y-10">
      <header className="space-y-1">
        <Link href="/" className="text-sm text-neutral-600 underline">
          ← Tutti i team
        </Link>
        <h1 className="text-3xl font-semibold">{team.name}</h1>
        <p className="text-sm text-neutral-500">
          Creato {fmt(team.createdAt)} · {user.name}
        </p>
      </header>

      <SoulSection teamId={team.id} history={soulHistory} />
      <TeamSection teamId={team.id} history={teamHistory} />
      <ManagerSection teamId={team.id} history={managerHistory} />
    </main>
  );
}

function ComponentHeader({
  teamId,
  component,
  title,
  subtitle,
  lastTakenAt,
}: {
  teamId: string;
  component: 'SOUL' | 'TEAM' | 'MANAGER';
  title: string;
  subtitle: string;
  lastTakenAt: Date | undefined;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="text-sm text-neutral-600">{subtitle}</p>
        {lastTakenAt ? (
          <p className="mt-1 text-xs text-neutral-500">
            Ultimo rilevamento: {fmt(lastTakenAt)} ({daysSince(lastTakenAt)} giorni fa)
          </p>
        ) : (
          <p className="mt-1 text-xs text-neutral-500">Nessun rilevamento ancora.</p>
        )}
      </div>
      <Link
        href={`/teams/${teamId}/measurements/new?component=${component}`}
        className="rounded bg-neutral-900 px-3 py-2 text-sm text-white"
      >
        Nuovo rilevamento
      </Link>
    </div>
  );
}

function SoulSection({ teamId, history }: { teamId: string; history: ParsedSoul[] }) {
  const last = history.at(-1);
  const trend: SoulTrendPoint[] = history.map((m) => ({
    date: fmt(m.takenAt),
    catalyst: m.cluster.catalyst,
    guardian: m.cluster.guardian,
    blocked: m.cluster.blocked,
    solo: m.cluster.solo,
  }));

  return (
    <section className="space-y-4 rounded-xl border bg-white p-5">
      <ComponentHeader
        teamId={teamId}
        component="SOUL"
        title="Anime del team"
        subtitle="Radar a 4 cluster (Bloccati / Solisti / Guardiani / Catalizzatori), 0-15 ciascuno. Suggerito ogni 6 mesi."
        lastTakenAt={last?.takenAt}
      />
      {last ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">Snapshot più recente</h3>
            <SoulRadar breakdown={last.cluster} />
            <ul className="mt-3 grid grid-cols-2 gap-1 text-sm">
              <li>Catalizzatori: <strong>{last.cluster.catalyst}</strong>/15</li>
              <li>Guardiani: <strong>{last.cluster.guardian}</strong>/15</li>
              <li>Bloccati: <strong>{last.cluster.blocked}</strong>/15</li>
              <li>Solisti: <strong>{last.cluster.solo}</strong>/15</li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">Andamento</h3>
            {trend.length > 1 ? (
              <SoulTrend data={trend} />
            ) : (
              <p className="text-sm text-neutral-500">Servono almeno due rilevamenti per vedere il trend.</p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">
          Lancia il primo rilevamento per disegnare il radar delle Anime.
        </p>
      )}
    </section>
  );
}

function TeamSection({ teamId, history }: { teamId: string; history: ParsedTeam[] }) {
  const last = history.at(-1);
  const trend = history.map((m) => ({ date: fmt(m.takenAt), score: m.overall }));

  return (
    <section className="space-y-4 rounded-xl border bg-white p-5">
      <ComponentHeader
        teamId={teamId}
        component="TEAM"
        title="Team score"
        subtitle="33 domande, 1-100. Le bande in sfondo aiutano a leggere la fascia (urgenza / abitudini / ottimizzare / ispirazione)."
        lastTakenAt={last?.takenAt}
      />
      {last ? (
        <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">Snapshot più recente</h3>
            <ScoreBadge value={last.overall} max={100} bandLabel={last.band.label} bandColor={last.band.color} />
            <p className="mt-3 text-sm text-neutral-700">{last.band.description}</p>
            <p className="mt-2 text-sm text-neutral-700"><em>Azioni:</em> {last.band.actions}</p>
            <ActionableAnswers
              title="Aree di intervento (risposte 0 o 1)"
              entries={lowAnswers(last.answers, TEAM_QUESTIONS)}
            />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">Andamento</h3>
            <TeamTrend data={trend} />
          </div>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Nessun Team score ancora rilevato.</p>
      )}
    </section>
  );
}

function ManagerSection({ teamId, history }: { teamId: string; history: ParsedManager[] }) {
  const last = history.at(-1);
  const trend = history.map((m) => ({ date: fmt(m.takenAt), score: m.overall }));

  return (
    <section className="space-y-4 rounded-xl border bg-white p-5">
      <ComponentHeader
        teamId={teamId}
        component="MANAGER"
        title="Manager score"
        subtitle="10 affermazioni sui tuoi comportamenti come manager (0-30)."
        lastTakenAt={last?.takenAt}
      />
      {last ? (
        <div className="grid gap-6 md:grid-cols-[2fr_3fr]">
          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">Snapshot più recente</h3>
            <ScoreBadge value={last.overall} max={30} bandLabel={last.band.label} bandColor={last.band.color} />
            <p className="mt-3 text-sm text-neutral-700">{last.band.description}</p>
            <p className="mt-2 text-sm text-neutral-700"><em>Azioni:</em> {last.band.actions}</p>
            <ActionableAnswers
              title="Comportamenti più deboli (risposte 0 o 1)"
              entries={lowAnswers(last.answers, MANAGER_ITEMS)}
            />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">Andamento</h3>
            <ManagerTrend data={trend} />
            <h3 className="mt-4 mb-2 text-sm font-medium text-neutral-700">Risposte ultimo rilevamento</h3>
            <AnswersBars data={managerBars(last.answers)} />
          </div>
        </div>
      ) : (
        <p className="text-sm text-neutral-500">Nessun Manager score ancora rilevato.</p>
      )}
    </section>
  );
}

function ScoreBadge({
  value,
  max,
  bandLabel,
  bandColor,
}: {
  value: number;
  max: number;
  bandLabel: string;
  bandColor: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="text-5xl font-semibold tabular-nums">
        {value}
        <span className="text-2xl text-neutral-500">/{max}</span>
      </div>
      <span
        className="rounded-full px-3 py-1 text-xs font-medium text-white"
        style={{ backgroundColor: bandColor }}
      >
        {bandLabel}
      </span>
    </div>
  );
}

type LowEntry = { id: string; label: string; value: number };

function lowAnswers(
  answers: Record<string, LikertAnswer>,
  items: readonly { id: string; number: number; text: string }[],
): LowEntry[] {
  return items
    .map((q) => ({
      id: q.id,
      label: `${q.number}. ${q.text}`,
      value: answers[q.id] ?? 0,
    }))
    .filter((e) => e.value <= 1)
    .sort((a, b) => a.value - b.value);
}

function ActionableAnswers({ title, entries }: { title: string; entries: LowEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="mt-4 text-sm text-neutral-500">
        Nessuna risposta sotto la soglia (0-1) — tutto in zona consolidata.
      </p>
    );
  }
  return (
    <div className="mt-4">
      <h4 className="mb-2 text-sm font-medium text-neutral-700">{title}</h4>
      <ul className="space-y-2 text-sm">
        {entries.map((e) => (
          <li key={e.id} className="rounded border bg-neutral-50 p-2">
            <span className="mr-2 inline-block rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">
              {e.value}
            </span>
            {e.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function managerBars(answers: Record<string, LikertAnswer>): AnswerBar[] {
  return MANAGER_ITEMS.map((item) => ({
    id: item.id,
    label: `${item.number}`,
    value: answers[item.id] ?? 0,
  }));
}
