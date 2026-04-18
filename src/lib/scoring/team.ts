import type { LikertAnswer, Scorer, ScoreBand, ScoreResult } from './types';
import { isValidLikert } from './types';

export const TEAM_VERSION = '1.0.0';

export type TeamPillarId =
  | 'culture_safety'
  | 'communication_conflict'
  | 'autonomy_trust'
  | 'alignment_purpose'
  | 'growth_adaptability'
  | 'ecosystem_collaboration';

export type TeamPillar = {
  id: TeamPillarId;
  label: string;
  category: 'INT' | 'EST';
  weightPct: number;
};

export const TEAM_PILLARS: readonly TeamPillar[] = [
  { id: 'culture_safety', label: 'Cultura del supporto e Sicurezza psicologica', category: 'INT', weightPct: 25 },
  { id: 'communication_conflict', label: 'Comunicazione autentica e Gestione del conflitto', category: 'INT', weightPct: 20 },
  { id: 'autonomy_trust', label: 'Autonomia e Fiducia organizzativa', category: 'EST', weightPct: 15 },
  { id: 'alignment_purpose', label: 'Allineamento su obiettivi e Scopo comune', category: 'EST', weightPct: 15 },
  { id: 'growth_adaptability', label: 'Crescita continua e Adattabilità', category: 'INT', weightPct: 15 },
  { id: 'ecosystem_collaboration', label: 'Collaborazione ecosistemica e Relazioni esterne', category: 'EST', weightPct: 10 },
] as const;

export type TeamQuestion = {
  id: string;
  number: number;
  text: string;
};

export const TEAM_QUESTIONS: readonly TeamQuestion[] = [
  { id: 'team.q1', number: 1, text: 'Il Team promuove attivamente l\u2019inclusione e assicura che tutti, compresi i nuovi arrivati, si sentano rispettati e accettati fin da subito?' },
  { id: 'team.q2', number: 2, text: 'La comunicazione è aperta, trasparente, focalizzata sulla chiarezza e priva di filtri superflui?' },
  { id: 'team.q3', number: 3, text: 'I membri del Team si sentono a proprio agio nel fare domande, esprimere dubbi o ammettere errori senza timore di essere giudicati o subire ripercussioni?' },
  { id: 'team.q4', number: 4, text: 'Il Team affronta i disaccordi e i conflitti in modo diretto e costruttivo, vedendoli come un\u2019opportunità e non come qualcosa da evitare?' },
  { id: 'team.q5', number: 5, text: 'Il Team ha sufficiente autonomia decisionale sui propri processi e su come raggiungere gli obiettivi, senza interferenze o micro-gestione esterna?' },
  { id: 'team.q6', number: 6, text: 'Quando si presenta un problema difficile, il Team dimostra supporto autentico e si attiva per aiutare chi è in difficoltà?' },
  { id: 'team.q7', number: 7, text: 'L\u2019azienda dimostra fiducia concreta nelle capacità del Team delegando responsabilità importanti e complesse?' },
  { id: 'team.q8', number: 8, text: 'I feedback vengono dati e ricevuti regolarmente in modo onesto, specifico e con l\u2019intento di promuovere la crescita individuale e del Team?' },
  { id: 'team.q9', number: 9, text: 'Il Team cerca attivamente di conoscere e valorizzare i punti di forza e il potenziale unico di ogni membro, lavorando con le persone che ha a disposizione?' },
  { id: 'team.q10', number: 10, text: 'Il Team si sente libero di sperimentare nuove soluzioni e approcci, anche se questo comporta un margine di rischio controllato in termini di tempo e pianificazione?' },
  { id: 'team.q11', number: 11, text: 'L\u2019ambiente incoraggia a prendere rischi calcolati e considera gli insuccessi come elementi essenziali per la crescita e l\u2019apprendimento?' },
  { id: 'team.q12', number: 12, text: 'Tutti i membri del Team hanno una chiara comprensione degli obiettivi comuni e del loro contributo individuale a essi?' },
  { id: 'team.q13', number: 13, text: 'Il Team dedica regolarmente tempo alla riflessione critica sui propri processi e performance per identificare aree di miglioramento e nuove abitudini?' },
  { id: 'team.q14', number: 14, text: 'Quando un nuovo membro è in evidente difficoltà, riceve un pieno supporto che accelera la sua crescita, anche a costo di una temporanea riduzione della performance del Team?' },
  { id: 'team.q15', number: 15, text: 'Il Team si sente parte di uno scopo più grande che va oltre i compiti individuali (perché lavoriamo insieme)?' },
  { id: 'team.q16', number: 16, text: 'Le decisioni importanti vengono comunicate in modo chiaro a tutti, spiegando il perché dietro di esse?' },
  { id: 'team.q17', number: 17, text: 'Siamo propensi a rinunciare alla nostra \u201Carmatura di difesa\u201D e a mostrare il nostro vero sé all\u2019interno del Team?' },
  { id: 'team.q18', number: 18, text: 'I membri del Team sono aperti all\u2019apprendimento di nuove competenze e all\u2019adozione di nuove metodologie di lavoro?' },
  { id: 'team.q19', number: 19, text: 'I membri del Team sono capaci di \u201Cmettersi nei panni degli altri\u201D per comprendere le diverse dinamiche e situazioni in cui si trovano i colleghi?' },
  { id: 'team.q20', number: 20, text: 'Il management fornisce il supporto necessario evitando di interferire eccessivamente nelle operazioni quotidiane?' },
  { id: 'team.q21', number: 21, text: 'Il Team riesce a trasformare le tensioni interne in opportunità per rafforzare le relazioni e l\u2019efficacia, invece di nasconderle sotto il tappeto?' },
  { id: 'team.q22', number: 22, text: 'Ogni membro del Team si assume la piena responsabilità dei propri compiti e del proprio contributo al risultato finale?' },
  { id: 'team.q23', number: 23, text: 'Quando i problemi o i comportamenti \u201Cstrani ed evasivi\u201D di un collega emergono, il Team sceglie di parlarne apertamente con la persona coinvolta, piuttosto che evitarlo?' },
  { id: 'team.q24', number: 24, text: 'Il Team torna periodicamente sugli obiettivi per tenerli freschi in mente, chiedere chiarimenti e assicurare un allineamento costante?' },
  { id: 'team.q25', number: 25, text: 'Quando è necessario, i membri del Team riescono a sostenere una conversazione difficile o a dare un feedback spiacevole in modo assertivo e non aggressivo?' },
  { id: 'team.q26', number: 26, text: 'Il Team percepisce che l\u2019azienda si fida della sua professionalità nel gestire e risolvere le proprie sfide e i propri problemi?' },
  { id: 'team.q27', number: 27, text: 'I successi del Team vengono riconosciuti e celebrati in modo appropriato, rafforzando la motivazione collettiva e il senso di appartenenza?' },
  { id: 'team.q28', number: 28, text: 'Il Team alimenta l\u2019abitudine di studiare e approfondire argomenti, dedicando tempo alla condivisione di nuove conoscenze?' },
  { id: 'team.q29', number: 29, text: 'Il Team collabora efficacemente e senza attriti con altri dipartimenti, comprendendo che il proprio lavoro si inserisce in un quadro più ampio?' },
  { id: 'team.q30', number: 30, text: 'Quando sorgono problemi che coinvolgono più funzioni (attività interdipendenti), il Team partecipa attivamente alla ricerca di soluzioni collaborative e integrate?' },
  { id: 'team.q31', number: 31, text: 'Il Team accoglie il cambiamento e le sfide come opportunità di innovazione e crescita, trasformando gli ostacoli in apprendimento?' },
  { id: 'team.q32', number: 32, text: 'Il Team è proattivo nel condividere informazioni rilevanti e necessarie con gli stakeholder esterni (management, altri team, clienti) per evitare che un ritardo diventi un grave problema altrove?' },
  { id: 'team.q33', number: 33, text: 'Il Team è proattivo nell\u2019identificare e risolvere problemi e si sfida regolarmente a immaginare scenari futuri per sviluppare la capacità di adattamento?' },
] as const;

export const TEAM_SCORE_RANGE = { min: 1, max: 100 } as const;
export const TEAM_SCORE_GIFT = 1;

export const TEAM_BANDS: readonly ScoreBand[] = [
  {
    id: 'urgency',
    label: 'Urgenza di iniziare',
    color: '#7f1d1d',
    range: [1, 33],
    description:
      'Il Team sta affrontando sfide critiche nei suoi principi fondamentali. Le aree di miglioramento sono significative; è necessario un intervento urgente per stabilire le basi e la sicurezza psicologica.',
    actions: 'Stabilire priorità e basi. Intervenire sulle abitudini relative alle risposte con valore 0 e 1.',
  },
  {
    id: 'habits',
    label: 'Lavorare sulle abitudini',
    color: '#a16207',
    range: [34, 65],
    description:
      'Il Team ha riconosciuto le sue basi, ma le abitudini essenziali non sono ancora consolidate. Ci sono buone intenzioni, ma le aree deboli necessitano di azione mirata per diventare una norma consolidata.',
    actions: 'Spostare i comportamenti dall\u2019intenzione all\u2019abitudine. Portare le risposte 1 al valore 2.',
  },
  {
    id: 'optimize',
    label: 'Ottimizzare l\u2019efficacia',
    color: '#166534',
    range: [66, 82],
    description:
      'Il Team opera bene e le norme di lavoro sono chiare e funzionali. L\u2019obiettivo è ottimizzare questi aspetti e rafforzare le diverse dinamiche per aumentare ulteriormente l\u2019efficacia complessiva.',
    actions: 'Mantenere i comportamenti come norme consolidate e cercare l\u2019ottimizzazione.',
  },
  {
    id: 'inspiration',
    label: 'Ispirazione per l\u2019azienda',
    color: '#1d4ed8',
    range: [83, 100],
    description:
      'Il Team eccelle nella maggior parte delle aree chiave e i comportamenti sono punti di forza spontanei. L\u2019obiettivo è condividere le proprie best practice per elevare l\u2019intera organizzazione.',
    actions: 'Condividere le best practice e agire come bussola per l\u2019organizzazione.',
  },
] as const;

export function interpretTeamScore(score: number): ScoreBand {
  for (const band of TEAM_BANDS) {
    if (score >= band.range[0] && score <= band.range[1]) return band;
  }
  throw new Error(`Team score fuori range: ${score}`);
}

export type TeamInput = {
  answers: Record<string, LikertAnswer>;
};

export function computeTeamScore(input: TeamInput): ScoreResult {
  let sum = 0;
  const breakdown: Record<string, number> = {};

  for (const q of TEAM_QUESTIONS) {
    const answer = input.answers[q.id];
    if (!isValidLikert(answer)) {
      throw new Error(`Team: risposta mancante o non valida per domanda "${q.id}"`);
    }
    sum += answer;
    breakdown[q.id] = answer;
  }

  const overall = TEAM_SCORE_GIFT + sum;
  const band = interpretTeamScore(overall);

  return {
    overall,
    breakdown,
    band,
    version: TEAM_VERSION,
  };
}

export const teamScorer: Scorer<TeamInput> = {
  component: 'TEAM',
  version: TEAM_VERSION,
  compute: computeTeamScore,
};
