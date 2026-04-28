import { recordMeasurementAction } from '@/app/_actions/measurements';
import { SOUL_ITEMS, type SoulCluster } from '@/lib/scoring';
import { LikertScale } from './LikertScale';

const CLUSTER_LABEL: Record<SoulCluster, string> = {
  blocked: 'Bloccate',
  solo: 'Soliste',
  guardian: 'Guardiane',
  catalyst: 'Catalizzatrici',
};

const CLUSTER_ORDER: SoulCluster[] = ['blocked', 'solo', 'guardian', 'catalyst'];

export function SoulForm({ teamId }: { teamId: string }) {
  return (
    <form action={recordMeasurementAction} className="space-y-6">
      <input type="hidden" name="teamId" value={teamId} />
      <input type="hidden" name="component" value="SOUL" />

      <p className="rounded bg-neutral-100 p-4 text-sm text-neutral-700">
        Rispondi alle 20 affermazioni pensando a te stesso/a in questo momento.
        Per ogni affermazione, scegli il valore che meglio descrive quanto è
        vera per te (0 = quasi mai, 3 = quasi sempre).
      </p>

      {CLUSTER_ORDER.map((cluster) => {
        const items = SOUL_ITEMS.filter((i) => i.cluster === cluster);
        let i = 0;
        return (
          <section key={cluster} className="space-y-3">
            <h2 className="text-xl font-semibold">{CLUSTER_LABEL[cluster]}</h2>
            {items.map((item) => {
              i += 1;
              return (
                <LikertScale
                  key={item.id}
                  name={item.id}
                  questionNumber={i}
                  questionText={item.text}
                />
              );
            })}
          </section>
        );
      })}

      <button type="submit" className="rounded bg-neutral-900 px-4 py-2 text-white">
        Salva rilevamento Anime
      </button>
    </form>
  );
}
