import type { About, ChiSonoContent } from '../types';
import { chrome } from './chrome';

// Italian copy of the Chi sono page (D-046): the former About section of the Home, moved unchanged.
// No portrait (D-022: the photo is not delivered). Strings marked `provisional` are new (D-040).

const about: About = {
  id: 'chi-sono',
  title: 'Chi sono',
  lead: 'Sono Massimo Bergi, consulente IT e AI freelance a Brescia.',
  bio: "Laureato magistrale in Ingegneria informatica, con oltre dieci anni di esperienza tecnica su sistemi complessi, reti e sviluppo software. Aiuto le aziende e le scuole ad usare l'AI e la tecnologia in modo concreto, con adattamento al contesto, oltre a fare sviluppo e formazione.",
  facts: [
    {
      label: 'Studi',
      value:
        "Ho conseguito la laurea magistrale in Ingegneria informatica (classe LM-32) all'Università degli Studi Guglielmo Marconi, nel 2025.",
    },
    {
      label: 'Esperienza',
      value:
        'Oltre 10 anni di esperienza tecnica. Dal 2014 al 2025 sono stato Senior Technical Specialist: coordinamento di squadre e manutenzione di sistemi tecnologici complessi (controllo, reti, comunicazione).',
    },
    {
      label: 'Docenza',
      value: '2 anni come docente per enti di formazione, nei corsi IFTS di sviluppo software (corsi di formazione tecnica che si fanno dopo il diploma).',
    },
  ],
  skillsLabel: 'Competenze principali',
  skills: [
    'Claude e Claude Code',
    'Claude Agent SDK e agenti AI',
    'Python',
    'Linux',
    'SQL e basi di dati',
    'Docker e Kubernetes (AWS e Google Cloud)',
    'Machine learning',
    'Reti e sistemi IT',
  ],
  skillsNote:
    'Linux: un sistema operativo molto usato sui server. SQL: il linguaggio per leggere e gestire i dati archiviati in tabelle. Docker e Kubernetes: strumenti per far funzionare le applicazioni in ambienti separati e gestirli su più computer. Machine learning: programmi che imparano dai dati invece di seguire solo regole scritte a mano.',
  certificationsLabel: 'Certificazioni principali',
  certifications: [
    'Google: Prompting Essentials (specializzazione)',
    'Google: Use AI Responsibly',
    'Google: IT Automation with Python (specializzazione)',
    'Google: Architecting with Google Kubernetes Engine',
    'MIT Open Learning: Machine Learning with Python',
    'DataTalksClub: Machine Learning Zoomcamp',
  ],
  languagesLabel: 'Lingue',
  languages: 'Italiano madrelingua, inglese professionale, spagnolo elementare.',
  profileLink: {
    label: 'Il resto del mio percorso è su LinkedIn',
    href: 'https://www.linkedin.com/in/massimobergi/',
  },
};

export const chiSono: ChiSonoContent = {
  lang: 'it',

  // provisional: title and description of the page. The h1 is the existing section title of `about` (no new wording).
  meta: {
    title: "Chi sono — Massimo Bergi, Consulente IT e AI",
    description:
      "Laureato magistrale in Ingegneria informatica, oltre dieci anni di esperienza tecnica. Competenze e percorso di Massimo Bergi, consulente IT e AI.",
    ogLocale: 'it_IT',
  },

  chrome,

  structured: {
    jobTitle: 'Consulente IT e AI',
    alumniOf: 'Università degli Studi Guglielmo Marconi',
    knowsLanguage: ['it', 'en', 'es'],
  },

  about,
};
