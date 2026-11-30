import type { HomeContent } from '../types';
import { chrome } from './chrome';
import { programmeCore, programmeLabels } from './programmes';

// Italian copy of the Home. Every fact comes from the public facts extract
// (Confermato, Pubblico = si); tone per D-003/D-035: informal "tu", first person.
// Public copy is approved by the maintainer before publishing.
export const home: HomeContent = {
  lang: 'it',

  meta: {
    title: 'Massimo Bergi — Consulente IT e AI a Brescia, Italia',
    description:
      'Consulenza, sviluppo e formazione su AI e IT per aziende e scuole a Brescia e provincia (Italia), in presenza e da remoto. La prima chiamata è gratuita.',
    ogLocale: 'it_IT',
    jsonLdDescription:
      'Consulente IT e AI a Brescia. Consulenza, sviluppo e formazione per aziende e scuole.',
  },

  chrome,

  hero: {
    eyebrow: 'Consulente IT e AI · Brescia',
    title: 'Massimo Bergi, Consulente IT e AI',
    subtitle: 'Consulenza, sviluppo e formazione per aziende e scuole a Brescia e provincia',
    valueSentence:
      "Porto l'AI e le competenze tecniche nelle aziende e nelle scuole, e faccio in modo che l'infrastruttura funzioni.",
    primaryCta: { label: 'Parliamone', href: '#contatti' },
    secondaryCta: { label: 'Scopri la formazione', href: '/formazione/' },
  },

  services: {
    id: 'servizi',
    title: 'Servizi per le aziende',
    intro:
      "Lavoro con le aziende in tre ambiti: AI, assistenza e consulenza IT, sviluppo software su misura. Per ogni servizio ti dico subito cosa include e cosa ricevi alla fine.",
    items: [
      {
        name: 'Implementazione AI',
        includeLabel: 'Cosa include',
        include:
          "Assistenti AI interni, automazioni (compiti ripetitivi che il computer svolge da solo) e integrazioni con i sistemi che l'azienda usa già (far dialogare tra loro programmi diversi).",
        deliveryLabel: 'Cosa ricevi',
        delivery:
          "Un assistente o un'automazione funzionante e documentata, con la formazione per usarla.",
        forLabel: 'Per',
        forWho: 'Aziende',
        note: 'Preventivo gratuito.',
      },
      {
        name: 'Assistenza e consulenza IT',
        includeLabel: 'Cosa include',
        include: 'Gestione dei sistemi, delle reti e della sicurezza informatica.',
        deliveryLabel: 'Cosa ricevi',
        delivery: 'Un intervento risolto o un sistema configurato, con report e documentazione.',
        forLabel: 'Per',
        forWho: 'Aziende',
        note: 'Preventivo gratuito.',
      },
      {
        name: 'Sviluppo software su misura',
        includeLabel: 'Cosa include',
        include: 'Quattro tipi di progetto:',
        includeList: [
          'Automazioni e integrazioni: far svolgere al computer i compiti ripetitivi e far dialogare i programmi (Python, n8n o Make, API: i collegamenti che permettono a programmi diversi di scambiarsi dati).',
          'Applicazioni e agenti AI: programmi che usano l\'AI per portare a termine un compito (Claude, Claude Agent SDK).',
          'Web app e API: applicazioni che si usano dal browser e i collegamenti con gli altri sistemi (Python, JavaScript, database SQL: archivi di dati organizzati in tabelle).',
          'Analisi dati e dashboard: i dati dell\'azienda letti e riassunti in pagine chiare (Python, SQL).',
        ],
        deliveryLabel: 'Cosa ricevi',
        delivery: 'Il software consegnato con il codice, la documentazione e il supporto iniziale.',
        forLabel: 'Per',
        forWho: 'Aziende',
        note: 'Preventivo gratuito.',
      },
    ],
  },

  training: {
    id: 'formazione',
    title: 'Formazione per scuole e aziende',
    intro: 'Quattro corsi per le scuole e per le aziende.',
    programmes: [
      {
        name: programmeCore[0].name,
        audience:
          'Aziende: personale amministrativo e operativo. Scuole: docenti, personale ATA (amministrativo, tecnico e ausiliario), studenti.',
        description:
          'File e cloud (spazi online dove salvare i file), posta e calendario, strumenti collaborativi, videoconferenza e uso consapevole del web.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[0].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[0].start}`,
      },
      {
        name: programmeCore[1].name,
        audience: 'Aziende: tutti i dipendenti. Scuole: docenti, personale, studenti.',
        description:
          'Riconoscere phishing (messaggi falsi che cercano di rubare dati e password) e truffe (anche con voci e video falsi creati con l\'AI), password e autenticazione a due fattori, backup (copie di sicurezza dei dati), cosa fare in caso di incidente.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[1].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[1].start}`,
      },
      {
        name: programmeCore[2].name,
        audience: 'Aziende: tutti i ruoli. Scuole: docenti e studenti degli ultimi anni di scuola.',
        description:
          "Cos'è l'AI generativa (l'intelligenza artificiale che crea testi, immagini e altri contenuti a partire da una richiesta), come scrivere buone richieste e usarla nel lavoro e nella didattica, con i suoi limiti ed errori e la giusta attenzione ai dati riservati.",
        durationLabel: programmeLabels.duration,
        duration: programmeCore[2].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[2].start}`,
      },
      {
        name: programmeCore[3].name,
        audience:
          'Aziende: team tecnici, responsabili, professionisti. Scuole: docenti di informatica, istituti tecnici.',
        description:
          'Automazioni con n8n o Make, agenti AI, ricerca nei documenti aziendali, integrazioni con API (i collegamenti che permettono a programmi diversi di scambiarsi dati), sviluppo assistito dall\'AI, costi e rischi, modelli locali (modelli AI che girano sui computer di chi li usa, senza mandare i dati a servizi esterni) per i dati riservati.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[3].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[3].start}`,
      },
    ],
    delivery:
      'I corsi si tengono online e/o in presenza; in presenza vengo sempre presso la sede della tua azienda o della tua scuola. I materiali sono inclusi.',
    pageLink: { label: 'Vedi programmi e pacchetti', href: '/formazione/' },
  },

  howIWork: {
    id: 'come-lavoro',
    title: 'Come lavoro',
    intro: 'Quattro passi, dalla prima chiamata al supporto dopo la consegna.',
    steps: [
      { title: 'Chiamata iniziale gratuita', text: 'Ci sentiamo per capire di cosa hai bisogno.' },
      {
        title: 'Proposta con scopo, tempi e costo',
        text: 'Ti scrivo cosa farò, in quanto tempo e a che costo.',
      },
      { title: 'Realizzazione', text: 'Faccio il lavoro che abbiamo concordato.' },
      {
        title: 'Supporto dopo la consegna',
        text: 'Dopo la consegna resto a disposizione per il supporto.',
      },
    ],
  },

  cases: {
    id: 'casi',
    title: 'Casi',
    intro: "Due lavori, raccontati senza nomi: in entrambi i casi si tratta di un'azienda.",
    items: [
      {
        title: 'Assistente AI interno con Open WebUI, Ollama e Qdrant',
        meta: 'Collaborazione di due mesi come AI Engineer, ottobre-novembre 2026',
        problemLabel: 'Problema',
        problem:
          "Un'azienda voleva un assistente AI interno, con tutti i componenti ospitati in proprio (nessun servizio AI esterno), e doveva decidere se installarlo on-premise, cioè sui propri server, o su cloud.",
        solutionLabel: 'Soluzione',
        solution:
          "Ho fatto un'analisi costi-benefici tra on-premise e cloud, poi ho sviluppato l'assistente con Open WebUI, con i modelli linguistici eseguiti in locale con Ollama e con il database vettoriale Qdrant (un archivio che permette di cercare nei documenti per significato). È installato su cloud, con tutti i componenti auto-ospitati, ed è pensato per scalare.",
        statusLabel: 'Stato',
        status: 'In produzione su cloud, dimensionato per scalare fino a circa 40 dipendenti utilizzatori.',
      },
      {
        title: 'Gestionale per la rotazione degli orari del personale',
        problemLabel: 'Problema',
        problem:
          "Un'azienda doveva organizzare la rotazione degli orari del personale in base alla disponibilità delle persone e alle necessità dell'azienda.",
        solutionLabel: 'Soluzione',
        solution:
          'Ho creato un software gestionale che costruisce la rotazione partendo dalla disponibilità e dalle necessità.',
        statusLabel: 'Stato',
        status: 'In fase di test.',
      },
    ],
  },

  about: {
    id: 'chi-sono',
    title: 'Chi sono',
    lead: 'Sono Massimo Bergi, consulente IT e AI freelance a Brescia.',
    bio: "Laureato magistrale in Ingegneria informatica, con oltre dieci anni di esperienza tecnica su sistemi complessi, reti e sviluppo software. Aiuto aziende e scuole a usare l'AI e la tecnologia in modo concreto, con consulenza, sviluppo e formazione.",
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
  },

  contact: {
    id: 'contatti',
    title: 'Contatti',
    intro: 'Parliamone: scrivimi due righe su cosa ti serve.',
    emailLabel: 'Email',
    replyTime: 'Ti rispondo entro 24 ore lavorative.',
    freeCall: 'La prima chiamata è gratuita.',
    areaLabel: 'Dove lavoro',
    area: 'In presenza a Brescia e provincia; in Lombardia e nelle zone limitrofe solo saltuariamente; da remoto in tutta Italia.',
    profilesLabel: 'Profili',
    privacyLink: { label: 'Come tratto i tuoi dati', href: '/privacy/' },
  },

  structured: {
    jobTitle: 'Consulente IT e AI',
    brandName: 'Massimo Bergi',
    alumniOf: 'Università degli Studi Guglielmo Marconi',
    knowsLanguage: ['it', 'en', 'es'],
    catalogName: 'Servizi e formazione',
    serviceTypes: [
      { name: 'Implementazione AI' },
      { name: 'Assistenza e consulenza IT' },
      { name: 'Sviluppo software su misura' },
      { name: 'Formazione', path: '/formazione/' },
    ],
    areaServed: [
      { type: 'AdministrativeArea', name: 'Brescia e provincia' },
      { type: 'AdministrativeArea', name: 'Lombardia' },
      { type: 'Country', name: 'Italia' },
    ],
    locality: 'Lumezzane',
    region: 'BS',
  },
};
