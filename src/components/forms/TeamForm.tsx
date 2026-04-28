import { recordMeasurementAction } from '@/app/_actions/measurements';
import { TEAM_QUESTIONS } from '@/lib/scoring';
import { LikertScale } from './LikertScale';

export function TeamForm({ teamId }: { teamId: string }) {
  return (
    <form action={recordMeasurementAction} className="space-y-6">
      <input type="hidden" name="teamId" value={teamId} />
      <input type="hidden" name="component" value="TEAM" />

      <p className="rounded bg-neutral-100 p-4 text-sm text-neutral-700">
        Rispondi alle 33 domande pensando al Team in questo momento.
        Lo score finale sarà 1 (regalo) + somma delle risposte (max 100).
      </p>

      {TEAM_QUESTIONS.map((q) => (
        <LikertScale
          key={q.id}
          name={q.id}
          questionNumber={q.number}
          questionText={q.text}
        />
      ))}

      <button type="submit" className="rounded bg-neutral-900 px-4 py-2 text-white">
        Salva rilevamento Team
      </button>
    </form>
  );
}
