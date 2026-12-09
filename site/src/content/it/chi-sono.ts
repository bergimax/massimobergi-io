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
    { title: 'Google: Prompting Essentials (specializzazione)', href: 'https://www.coursera.org/account/accomplishments/specialization/2DFWAFM7A74V' },
    { title: 'Google: Use AI Responsibly', href: 'https://www.coursera.org/account/accomplishments/verify/55D05HIC5Z6J' },
    { title: 'Google: IT Automation with Python (specializzazione)', href: 'https://www.coursera.org/account/accomplishments/specialization/GL5SHL762CZ6' },
    { title: 'Google: Architecting with Google Kubernetes Engine', href: 'https://www.skills.google/public_profiles/6a08f5d8-0b59-4a11-b21d-0fb78f7dbfd2/badges/6912131' },
    { title: 'MIT Open Learning: Machine Learning with Python', href: 'https://learn.mit.edu/certificate/course/0f270757-663d-4cb1-b36b-b9c850a8b46f' },
    { title: 'DataTalksClub: Machine Learning Zoomcamp', href: 'https://certificate.datatalks.club/ml-zoomcamp/2023/4214a3075560d1bc8ea6d124c9ef4930df8fc83e.pdf' },
    { title: 'DataTalksClub: AI Dev Tools Zoomcamp', href: 'https://certificate.datatalks.club/ai-dev-tools/2026/4214a3075560d1bc8ea6d124c9ef4930df8fc83e.pdf' },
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
