import type { Cases, HowIWork, ServiziContent, Services } from '../types';
import { chrome } from './chrome';

// Italian copy of the Servizi page (D-046). The blocks `services`, `howIWork` and `cases` are moved
// unchanged from the former Home (src/content/it/home.ts); every fact comes from the public facts extract.
// Strings marked `provisional` are new (D-040) and wait for the review R-010.

const services: Services = {
  id: 'servizi',
  title: 'Servizi per le aziende',
  intro:
    "Lavoro con le aziende in tre ambiti: AI, consulenza IT e revamping, sviluppo software su misura. Per ogni servizio ti dico subito cosa include e cosa ricevi alla fine.",
  items: [
    {
      name: 'Implementazione AI',
      includeLabel: 'Cosa include',
      include:
        "Assistenti AI interni, automazioni ed eventuali integrazioni con i sistemi che l'azienda usa già.",
      deliveryLabel: 'Cosa ricevi',
      delivery:
        "Un assistente o un'automazione funzionante e documentata, con la formazione per usarla ed eventuale assistenza dopo la consegna.",
      forLabel: 'Per',
      forWho: 'Aziende',
      note: 'Preventivo gratuito.',
      // provisional (task 026, D-040): link label.
      link: { label: 'Approfondisci: AI aziendale, on-premise o cloud', href: '/servizi/ai-aziendale-on-premise-o-cloud/' },
    },
    {
      name: 'Consulenza IT e revamping',
      includeLabel: 'Cosa include',
      include:
        'Consulenza su sistemi Linux e Windows, reti e sicurezza informatica, e revamping: l\'aggiornamento di sistemi obsoleti verso le tecnologie più recenti.',
      deliveryLabel: 'Cosa ricevi',
      delivery: 'Un sistema configurato o aggiornato, con report e documentazione.',
      forLabel: 'Per',
      forWho: 'Aziende',
      note: 'Preventivo gratuito.',
    },
    {
      name: 'Sviluppo software su misura',
      includeLabel: 'Cosa include',
      include: 'Quattro tipi di progetto:',
      includeList: [
        'Automazioni e integrazioni: far svolgere al computer i compiti ripetitivi e far dialogare i programmi (Python, n8n o Make, API).',
        'Applicazioni e agenti AI: programmi che usano l\'AI per portare a termine un compito (Claude, Claude Agent SDK, ChatGPT, Gemini).',
        'Web app e API: applicazioni che si usano dal browser e i collegamenti con gli altri sistemi (Python, JavaScript, database SQL).',
        'Analisi dati e dashboard: i dati dell\'azienda letti e riassunti in pagine chiare (Python, SQL).',
      ],
      deliveryLabel: 'Cosa ricevi',
      delivery: 'Il software consegnato con il codice, la documentazione e il supporto iniziale e in produzione.',
      forLabel: 'Per',
      forWho: 'Aziende',
      note: 'Preventivo gratuito.',
      // provisional (task 026, D-040): link label.
      link: { label: 'Approfondisci: sviluppo software su misura a Brescia', href: '/servizi/sviluppo-software-su-misura/' },
    },
  ],
};

const howIWork: HowIWork = {
  id: 'come-lavoro',
  title: 'Come lavoro',
  // provisional (task 060): territory sentence added to the intro.
  intro: 'Quattro passi: dalla prima chiamata al supporto dopo la consegna. Lavoro in presenza a Brescia e provincia e da remoto in tutta Italia.',
  steps: [
    { title: 'Chiamata iniziale gratuita', text: "Ci sentiamo per capire di cosa hai bisogno e qual è l'attuale stato di funzionamento di quella richiesta." },
    {
      title: 'Proposta con scopo, tempi e costo',
      text: 'Ti scrivo cosa farò, come lo farò, in quanto tempo e a che costo.',
    },
    { title: 'Realizzazione', text: 'Faccio il lavoro che abbiamo concordato.' },
    {
      title: 'Supporto dopo la consegna',
      text: 'Dopo la consegna resto a disposizione per il supporto, sia a chiamata che a contratto.',
    },
  ],
};

export const casesFull: Cases = {
  id: 'casi',
  title: 'Casi',
  intro: "Due lavori per aziende, raccontati senza nomi, e due progetti personali con il codice pubblico.",
  items: [
    {
      title: 'Assistente AI interno con Open WebUI, Ollama e Qdrant',
      meta: 'Collaborazione di due mesi come AI Engineer, ottobre-novembre 2026',
      problemLabel: 'Problema',
      problem:
        "Un'azienda voleva un assistente AI interno, con tutti i componenti ospitati in proprio (nessun servizio AI esterno), e doveva decidere se installarlo on-premise, cioè sui propri server, o su cloud, con una soluzione pensata per scalare.",
      solutionLabel: 'Soluzione',
      solution:
        "Ho fatto un'analisi costi-benefici tra on-premise e cloud, poi ho sviluppato l'assistente con Open WebUI, con i modelli linguistici eseguiti in locale con Ollama e con il database vettoriale Qdrant (un archivio che permette di cercare nei documenti per significato). La scelta di ogni criticità è stata discussa e condivisa con l'azienda, per poi procedere con il setup seguendo le linee scelte.",
      statusLabel: 'Stato',
      status: 'In produzione, dimensionato lato hardware e software per scalare fino a circa 40 dipendenti utilizzatori.',
    },
    {
      title: 'Gestionale per la rotazione degli orari del personale',
      problemLabel: 'Problema',
      problem:
        "Un'azienda doveva organizzare la rotazione degli orari del personale in base alla disponibilità delle persone e alle necessità dell'azienda.",
      solutionLabel: 'Soluzione',
      solution:
        'Ho creato un software gestionale che costruisce la rotazione partendo dalla disponibilità e dalle necessità in modo dinamico e scalabile.',
      statusLabel: 'Stato',
      status: 'In produzione.',
    },
    {
      // provisional: personal project taken from the public repository README (task 063); copy awaits the maintainer's approval (D-040).
      title: 'Manutenzione predittiva con machine learning',
      meta: 'Progetto personale, con codice pubblico su GitHub',
      problemLabel: 'Problema',
      problem:
        'Il fermo macchina imprevisto è una delle principali cause di perdita in produzione: si voleva stimare in anticipo la probabilità di guasto di una fresatrice industriale a partire dai dati dei sensori.',
      solutionLabel: 'Soluzione',
      solution:
        'Ho analizzato un dataset pubblico di manutenzione predittiva, confrontato diversi modelli e scelto un modello XGBoost, valutato su dati sbilanciati con metriche adatte come PR-AUC, recall e precision. Il modello è esposto da un servizio web (API REST in Flask) in un container Docker, messo online su cloud.',
      statusLabel: 'Stato',
      status: 'Completato e online, con test del servizio e guida alla pubblicazione.',
      summary:
        'Modello di machine learning che stima la probabilità di guasto di una macchina industriale dai dati dei sensori, esposto come servizio web in un container Docker e messo online.',
      link: { label: 'Il codice su GitHub', href: 'https://github.com/bergimax/ml-zoomcamp-predictive-maintenance' },
    },
    {
      // provisional: personal project taken from the public repository README (task 063, D-058); copy awaits the maintainer's approval (D-040).
      title: 'Previsione della volatilità dei future con machine learning',
      meta: 'Progetto personale, con codice pubblico su GitHub',
      problemLabel: 'Problema',
      problem:
        'La volatilità, cioè quanto si muove un prezzo in una giornata, è il dato di partenza per gestire il rischio: dimensionare le posizioni e fissare gli stop richiede di sapere in anticipo quanto sarà ampia la seduta successiva.',
      solutionLabel: 'Soluzione',
      solution:
        'Ho raccolto i dati giornalieri di quattro future (indice S&P 500, indice Nasdaq 100, petrolio WTI e oro), costruito le variabili e confrontato modelli semplici e di machine learning con una validazione rigorosamente temporale. Il modello scelto è esposto da un servizio web (API REST in Flask) in un container Docker, con i manifest per Kubernetes.',
      statusLabel: 'Stato',
      status: 'Completato: servizio provato in locale con Docker e Kubernetes.',
      summary:
        'Modello di machine learning che prevede la volatilità della seduta successiva di quattro future, esposto come servizio web in un container Docker.',
      link: { label: 'Il codice su GitHub', href: 'https://github.com/bergimax/futures-volatility-forecast' },
    },
  ],
};

// Compact cards for the Servizi page (task 036): the full cases live on the two child pages, so the
// text is not repeated. Summaries only reuse words of the approved cases (D-030, D-034).
const cases: Cases = {
  ...casesFull,
  items: [
    { ...casesFull.items[0], summary: "Assistente AI interno con tutti i componenti ospitati in proprio, scelto dopo un'analisi costi-benefici tra on-premise e cloud.", link: { label: 'Il caso per esteso: AI aziendale, on-premise o cloud', href: '/servizi/ai-aziendale-on-premise-o-cloud/#caso' } },
    { ...casesFull.items[1], summary: 'Software gestionale che costruisce la rotazione degli orari del personale partendo da disponibilità e necessità. In produzione.', link: { label: 'Il caso per esteso: sviluppo software su misura', href: '/servizi/sviluppo-software-su-misura/#esempio' } },
    casesFull.items[2],
    casesFull.items[3],
  ],
};

export const servizi: ServiziContent = {
  lang: 'it',

  // provisional: title and description of the page (search target "consulenza IT aziende Brescia", D-037, D-051).
  meta: {
    title:
      'Consulenza IT, AI e software a Brescia — Massimo Bergi',
    description:
      'Implementazione AI, consulenza IT e revamping dei sistemi e sviluppo software su misura per le aziende di Brescia e provincia. Preventivo gratuito.',
    ogLocale: 'it_IT',
  },

  chrome,

  structured: {
    jobTitle: 'Consulente IT e AI',
  },

  // provisional: h1 and one-sentence lead, built from the existing words "Servizi", "Come lavoro" and the Casi intro.
  intro: {
    id: 'intro',
    title: 'Servizi',
    text: 'Cosa faccio per le aziende, come lavoro due progetti per aziende raccontati in modo anonimizzato e un progetto personale.',
  },

  services,
  howIWork,
  cases,

  // provisional (task 043, R-013 Q2, D-040): short FAQ, answers only from the facts (services, first call,
  // territory, free quote); no price, no figure.
  faq: {
    id: 'domande-frequenti',
    title: 'Domande frequenti sui servizi',
    items: [
      {
        question: 'Che servizi offri alle aziende?',
        answer:
          'Sono Massimo Bergi e lavoro con le aziende in tre ambiti: implementazione AI, consulenza IT e revamping (l\'aggiornamento di sistemi obsoleti verso le tecnologie più recenti), sviluppo software su misura. Per ogni servizio ti dico subito cosa include e cosa ricevi alla fine.',
      },
      {
        question: 'Come funziona la prima chiamata?',
        answer:
          'La prima chiamata è gratuita: ci sentiamo per capire di cosa hai bisogno. Poi ti scrivo una proposta con scopo, tempi e costo.',
      },
      {
        question: 'Lavori anche fuori Brescia?',
        answer:
          'Sì. Lavoro in presenza a Brescia e provincia, e in Lombardia e nelle zone limitrofe solo saltuariamente. Da remoto lavoro con aziende in tutta Italia.',
      },
      {
        question: 'Quanto costa un lavoro?',
        answer:
          'Il preventivo è gratuito: dopo la prima chiamata ricevi una proposta con scopo, tempi e costo.',
      },
    ],
  },

  // provisional: lead sentence of the call to action, from the existing contact intro and "first call is free".
  // The button label is the existing "Parliamone".
  request: {
    id: 'parliamone',
    title: "Parliamone",
    intro: 'Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita.',
    cta: { label: "Parliamone", href: '/contatti/' },
  },
};
