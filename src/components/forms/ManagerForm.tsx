import { recordMeasurementAction } from '@/app/_actions/measurements';
import { MANAGER_ITEMS } from '@/lib/scoring';
import { LikertScale } from './LikertScale';

export function ManagerForm({ teamId }: { teamId: string }) {
  return (
    <form action={recordMeasurementAction} className="space-y-6">
      <input type="hidden" name="teamId" value={teamId} />
      <input type="hidden" name="component" value="MANAGER" />

      <p className="rounded bg-neutral-100 p-4 text-sm text-neutral-700">
        Rispondi alle 10 affermazioni pensando al tuo comportamento come
        manager. Lo score finale è la somma diretta delle risposte (0-30).
      </p>

      {MANAGER_ITEMS.map((item) => (
        <LikertScale
          key={item.id}
          name={item.id}
          questionNumber={item.number}
          questionText={item.text}
        />
      ))}

      <button type="submit" className="rounded bg-neutral-900 px-4 py-2 text-white">
        Salva rilevamento Manager
      </button>
    </form>
  );
}
