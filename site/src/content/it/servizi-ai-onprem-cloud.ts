import type { SearchPageContent, ServiceItem } from '../types';
import { chrome } from './chrome';
import { servizi, casesFull } from './servizi';

// Italian page /servizi/ai-aziendale-on-premise-o-cloud/ (task 026). Search target (D-037): "AI aziendale on-premise o cloud".
// The service block and the case are the approved Servizi texts, reused unchanged (D-033, D-034). Everything else is
// new copy marked `provisional` (D-040) and waits for the review R-011. No general advice on on-premise versus cloud,
// no figure, no provider name, no company detail.

// The page links to itself nowhere: the "Approfondisci" link of the Servizi block is left out.
const { link: _link, ...service }: ServiceItem = servizi.services.items[0];

export const serviziAiOnPremCloud: SearchPageContent = {
  lang: 'it',

  // provisional: title and description.
  meta: {
    title: 'AI aziendale: on-premise o cloud? — Massimo Bergi',
    description:
      'Un assistente AI interno per la tua azienda: on-premise o cloud? Come lavoro e un caso reale con Open WebUI, Ollama e Qdrant. Preventivo gratuito.',
    ogLocale: 'it_IT',
  },

  chrome,
  structured: { jobTitle: 'Consulente IT e AI' },

  // provisional: h1 and answer-first lead.
  intro: {
    id: 'intro',
    title: 'AI aziendale: on-premise o cloud?',
    text: 'Sono Massimo Bergi, consulente IT e AI a Brescia: aiuto le aziende ad avere un assistente AI interno, con tutti i componenti ospitati in proprio, e a decidere se installarlo on-premise o su cloud. In un lavoro recente la scelta tra le due soluzioni è arrivata dopo aver analizzato attentamente i costi e i benefici di entrambe.',
  },

  sections: [
    {
      kind: 'text',
      // provisional: h2, two neutral definitions in plain words (D-035), no pros/cons.
      section: {
        id: 'on-premise-cloud',
        title: 'Cosa significano on-premise e cloud',
        paragraphs: [
          "On-premise: il sistema gira sui server dell'azienda.",
          'Cloud: il sistema gira sui server di un fornitore, a cui ci si collega via internet.',
        ],
      },
    },
    {
      kind: 'service',
      // provisional: h2 and intro of the block; the block itself is the approved Servizi text.
      heading: {
        id: 'cosa-faccio',
        title: 'Cosa faccio',
        intro: 'Il servizio di implementazione AI, con tutti i componenti ospitati in proprio, come nel caso che trovi qui sotto.',
      },
      item: service,
    },
    {
      kind: 'case',
      // provisional: h2 and intro; the card is the approved case 1 of the Servizi page.
      cases: {
        id: 'caso',
        title: 'Un caso reale',
        intro: "Un lavoro raccontato senza nomi: il cliente è un'azienda.",
        items: [casesFull.items[0]],
      },
    },
    {
      kind: 'text',
      // provisional: one-line pointer to Come lavoro on Servizi (facts: D-032).
      section: {
        id: 'come-lavoro',
        title: 'Come lavoro',
        paragraphs: ['Si parte da una chiamata iniziale gratuita e da una proposta con scopo, tempi e costo.'],
        links: [{ label: 'I quattro passi, nella pagina Servizi', href: '/servizi/#come-lavoro' }],
      },
    },
    {
      kind: 'text',
      // provisional: related links; the training sentence reuses the contents of the AI avanzata programme.
      section: {
        id: 'continua',
        title: 'Continua da qui',
        paragraphs: [
          'Se il tuo team vuole imparare a usare modelli locali per dati riservati, c\'è il programma di formazione AI avanzata.',
          'Il programma insegna anche a valutare costi e rischi dell\'AI.',
        ],
        links: [
          { label: 'Formazione: AI avanzata', href: '/formazione/#ai-avanzata' },
          { label: 'Sviluppo software su misura a Brescia', href: '/servizi/sviluppo-software-su-misura/' },
          { label: 'Tutti i servizi', href: '/servizi/' },
        ],
      },
    },
  ],

  // provisional: lead of the call to action (same as Servizi); the button is the existing "Parliamone".
  request: {
    id: 'parliamone',
    title: 'Parliamone',
    intro: 'Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita.',
    cta: { label: 'Parliamone', href: '/contatti/' },
  },
};
