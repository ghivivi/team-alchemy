import type { LikertAnswer, Scorer, ScoreResult } from './types';
import { isValidLikert } from './types';

export const SOUL_VERSION = '1.0.0';

export type SoulCluster = 'blocked' | 'solo' | 'guardian' | 'catalyst';

export type SoulItem = {
  id: string;
  cluster: SoulCluster;
  text: string;
};

export const SOUL_ITEMS: readonly SoulItem[] = [
  // Bloccate
  { id: 'soul.blocked.1', cluster: 'blocked', text: 'Sento che il mio lavoro è diventato meccanico e ho perso gli stimoli che avevo all\u2019inizio.' },
  { id: 'soul.blocked.2', cluster: 'blocked', text: 'Mi sento delusa da promesse aziendali non mantenute o da una narrazione che non trovo nella realtà.' },
  { id: 'soul.blocked.3', cluster: 'blocked', text: 'Ho smesso di proporre cambiamenti perché sono convinta che tanto nulla migliorerà davvero.' },
  { id: 'soul.blocked.4', cluster: 'blocked', text: 'Mi sento inadeguata o fuori posto nel ruolo che ricopro attualmente.' },
  { id: 'soul.blocked.5', cluster: 'blocked', text: 'Tendo a stare sullo sfondo e a non esprimere opinioni perché ritengo che non interessino a nessuno.' },
  // Soliste
  { id: 'soul.solo.1', cluster: 'solo', text: 'Preferisco lavorare in autonomia e fatico a fidarmi del mio intuito senza l\u2019approvazione degli altri.' },
  { id: 'soul.solo.2', cluster: 'solo', text: 'Mi capita di delegare attività \u201Cscomparendo\u201D e lasciando che il Team decida senza il mio supporto reale.' },
  { id: 'soul.solo.3', cluster: 'solo', text: 'Tendo ad isolarmi tecnicamente perché preferisco il confronto con gli strumenti rispetto a quello con le persone.' },
  { id: 'soul.solo.4', cluster: 'solo', text: 'Seguo le mie intuizioni e i miei ritmi senza sentire la reale necessità di coordinarmi con gli altri.' },
  { id: 'soul.solo.5', cluster: 'solo', text: 'Sento che le mie competenze sono superiori a quelle del gruppo e fatico a \u201Ctradurle\u201D per gli altri.' },
  // Guardiane
  { id: 'soul.guardian.1', cluster: 'guardian', text: 'Trovo la mia sicurezza quasi esclusivamente nelle regole, nelle procedure e nei ruoli ben definiti.' },
  { id: 'soul.guardian.2', cluster: 'guardian', text: 'Mi chiedo spesso se valga la pena cambiare o rischiare quando le cose funzionano già bene così.' },
  { id: 'soul.guardian.3', cluster: 'guardian', text: 'Mi blocco se non ho un documento ufficiale o un\u2019autorizzazione formale per procedere.' },
  { id: 'soul.guardian.4', cluster: 'guardian', text: 'Preferisco rimanere nella mia zona di comfort ed evito di esplorare ambiti che non padroneggio.' },
  { id: 'soul.guardian.5', cluster: 'guardian', text: 'Analizzo ogni singola sfumatura e variabile per paura di sbagliare, finendo per ritardare l\u2019azione.' },
  // Catalizzatrici
  { id: 'soul.catalyst.1', cluster: 'catalyst', text: 'Mi trovo in una fase di trasformazione e cerco attivamente nuovi stimoli per crescere.' },
  { id: 'soul.catalyst.2', cluster: 'catalyst', text: 'Sono molto motivata e guardo ai colleghi più esperti come a riferimenti da cui apprendere.' },
  { id: 'soul.catalyst.3', cluster: 'catalyst', text: 'Mi impegno costantemente per immaginare scenari futuri e nuove possibilità per me e per gli altri.' },
  { id: 'soul.catalyst.4', cluster: 'catalyst', text: 'Cerco di essere il collante del gruppo, facilitando la comunicazione e l\u2019inclusione di tutti.' },
  { id: 'soul.catalyst.5', cluster: 'catalyst', text: 'Non ho paura di alzare la voce di fronte alle incoerenze per spingere il sistema a migliorare.' },
] as const;

export const SOUL_CLUSTER_RANGE = { min: 0, max: 15 } as const;

export type SoulInput = {
  answers: Record<string, LikertAnswer>;
};

export type SoulBreakdown = Record<SoulCluster, number>;

function emptyBreakdown(): SoulBreakdown {
  return { blocked: 0, solo: 0, guardian: 0, catalyst: 0 };
}

export function computeSoulScore(input: SoulInput): ScoreResult {
  const breakdown = emptyBreakdown();

  for (const item of SOUL_ITEMS) {
    const answer = input.answers[item.id];
    if (!isValidLikert(answer)) {
      throw new Error(`Soul: risposta mancante o non valida per item "${item.id}"`);
    }
    breakdown[item.cluster] += answer;
  }

  return {
    breakdown,
    version: SOUL_VERSION,
  };
}

export const soulScorer: Scorer<SoulInput> = {
  component: 'SOUL',
  version: SOUL_VERSION,
  compute: computeSoulScore,
};
