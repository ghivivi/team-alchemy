import type { LikertAnswer, Scorer, ScoreBand, ScoreResult } from './types';
import { isValidLikert } from './types';

export const MANAGER_VERSION = '1.0.0';

export type ManagerItem = {
  id: string;
  number: number;
  text: string;
};

export const MANAGER_ITEMS: readonly ManagerItem[] = [
  { id: 'manager.1', number: 1, text: 'Mi impegno costantemente per migliorare, come persona e leader, e cerco modi per esprimere il potenziale delle persone.' },
  { id: 'manager.2', number: 2, text: 'Dichiaro apertamente di fidarmi del Team, delego responsabilità importanti e lascio loro l\u2019autonomia sul come raggiungere gli obiettivi.' },
  { id: 'manager.3', number: 3, text: 'Intervengo per rimuovere ostacoli o problemi, evitando micro-management e interferenze durante la giornata.' },
  { id: 'manager.4', number: 4, text: 'Proteggo il Team dalle urgenze imposte dall\u2019esterno, aiutandoli a concentrarsi su ciò che è importante e non urgente.' },
  { id: 'manager.5', number: 5, text: 'Quando ci sono lacune di competenza, mi concentro sulla crescita delle persone senza pensare a ciò che manca.' },
  { id: 'manager.6', number: 6, text: 'Offro occasioni e tempo protetto per la formazione, la riflessione e l\u2019apprendimento di nuove competenze.' },
  { id: 'manager.7', number: 7, text: 'Promuovo momenti per conoscersi al di là delle attività di lavoro, per comprendere i bisogni e le sfumature di tutti.' },
  { id: 'manager.8', number: 8, text: 'Accetto l\u2019errore come opportunità di apprendimento e mi concentro sulla soluzione più che sulla ricerca del colpevole.' },
  { id: 'manager.9', number: 9, text: 'Comunico le decisioni e gli obiettivi con chiarezza. Mi assicuro che il Team comprenda il perché dietro le scelte e le azioni.' },
  { id: 'manager.10', number: 10, text: 'Mi sforzo di sostenere le conversazioni difficili in modo onesto e costruttivo, evitando l\u2019apatia o il disinteresse.' },
] as const;

export const MANAGER_SCORE_RANGE = { min: 0, max: 30 } as const;

export const MANAGER_BANDS: readonly ScoreBand[] = [
  {
    id: 'reactive',
    label: 'Manager reattivo',
    color: '#b91c1c',
    range: [0, 12],
    description:
      'La leadership è percepita come focalizzata sul controllo e sulla gestione delle emergenze. L\u2019ambiente genera insicurezza e demotivazione.',
    actions: 'Agisci con urgenza per stabilire fiducia e sicurezza. Concentrati sulle persone che hai e sulla rimozione degli ostacoli.',
  },
  {
    id: 'evolving',
    label: 'Manager in evoluzione',
    color: '#ca8a04',
    range: [13, 18],
    description:
      'Buone intenzioni e qualche abitudine corretta, ma la coerenza non è ancora stabile. Il Team riceve stimoli, ma è ancora esposto al rischio di micro-management o ambiguità.',
    actions: 'Trasforma le buone intenzioni in abitudini consolidate. Proteggi il Team dalle urgenze.',
  },
  {
    id: 'functional',
    label: 'Manager funzionale',
    color: '#16a34a',
    range: [19, 24],
    description:
      'La leadership crea un ambiente efficace. C\u2019è autonomia, fiducia reciproca e un buon focus sulla crescita. L\u2019obiettivo è ottimizzare e standardizzare le pratiche migliori.',
    actions: 'Ottimizza le tue azioni per puntare all\u2019eccellenza. Concentrati sulla diffusione della conoscenza e sulla coerenza del tuo messaggio.',
  },
  {
    id: 'thriving',
    label: 'Manager che funziona',
    color: '#1d4ed8',
    range: [25, 30],
    description:
      'La tua leadership è un modello. Hai consolidato abitudini che massimizzano potenziale, responsabilità e autonomia, incarnando i principi fondamentali di supporto e crescita continua.',
    actions: 'Mantieni lo slancio, celebra i successi e usa la tua esperienza come mentore per altri leader e aiutali a costruire Team Che Funzionano Davvero.',
  },
] as const;

export function interpretManagerScore(score: number): ScoreBand {
  for (const band of MANAGER_BANDS) {
    if (score >= band.range[0] && score <= band.range[1]) return band;
  }
  throw new Error(`Manager score fuori range: ${score}`);
}

export type ManagerInput = {
  answers: Record<string, LikertAnswer>;
};

export function computeManagerScore(input: ManagerInput): ScoreResult {
  let sum = 0;
  const breakdown: Record<string, number> = {};

  for (const item of MANAGER_ITEMS) {
    const answer = input.answers[item.id];
    if (!isValidLikert(answer)) {
      throw new Error(`Manager: risposta mancante o non valida per item "${item.id}"`);
    }
    sum += answer;
    breakdown[item.id] = answer;
  }

  const band = interpretManagerScore(sum);

  return {
    overall: sum,
    breakdown,
    band,
    version: MANAGER_VERSION,
  };
}

export const managerScorer: Scorer<ManagerInput> = {
  component: 'MANAGER',
  version: MANAGER_VERSION,
  compute: computeManagerScore,
};
