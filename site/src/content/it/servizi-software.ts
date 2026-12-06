import type { SearchPageContent, ServiceItem } from '../types';
import { chrome } from './chrome';
import { servizi, casesFull } from './servizi';
import { home } from './home';

// Italian page /servizi/sviluppo-software-su-misura/ (task 026). Search target (D-037): "sviluppo software su misura Brescia".
// The service block (D-021, D-033, D-044) and case 2 (D-030) are the approved Servizi texts, reused unchanged.
// Everything else is new copy marked `provisional` (D-040) and waits for the review R-011.
// Territory sentence in "Come lavoro" (R-011 Q4), so areaServed is in the JSON-LD; no technology outside D-021.

const { link: _link, ...service }: ServiceItem = servizi.services.items[2];

export const serviziSoftware: SearchPageContent = {
  lang: 'it',

  // provisional: title and description.
  meta: {
    title: 'Sviluppo software su misura a Brescia — Massimo Bergi',
    description:
      'Automazioni, applicazioni e agenti AI, web app e API, dashboard per le aziende di Brescia. Codice e documentazione inclusi. Preventivo gratuito.',
    ogLocale: 'it_IT',
  },

  chrome,
  structured: { jobTitle: 'Consulente IT e AI', areaServed: home.structured.areaServed },

  // provisional: h1 and answer-first lead.
  intro: {
    id: 'intro',
    title: 'Sviluppo software su misura a Brescia',
    text: 'Sviluppo software su misura per aziende di Brescia e provincia: dal gestionale alle automazioni, ti consegno il software con codice, documentazione e supporto iniziale.',
  },

  sections: [
    {
      kind: 'service',
      // provisional: h2 and intro of the block; the block itself is the approved Servizi text.
      heading: {
        id: 'cosa-posso-costruire',
        title: 'Cosa posso costruire',
        intro: 'I quattro tipi di progetto, con le tecnologie che uso, e cosa ricevi alla fine.',
      },
      item: service,
    },
    {
      kind: 'case',
      // provisional: h2 and intro; the card is the approved case 2 of the Servizi page ("in fase di test", no result).
      cases: {
        id: 'esempio',
        title: 'Un esempio',
        intro: "Un lavoro raccontato senza nomi: il cliente è un'azienda.",
        items: [casesFull.items[1]],
      },
    },
    {
      kind: 'text',
      // provisional: the approved short bio sentence, split in two (facts: degree LM-32, oltre 10 anni di esperienza tecnica).
      section: {
        id: 'da-dove-vengo',
        title: 'Da dove vengo',
        paragraphs: [
          'Sono laureato magistrale in Ingegneria informatica, con oltre dieci anni di esperienza tecnica su sistemi complessi, reti e sviluppo software.',
        ],
        links: [{ label: 'Chi sono', href: '/chi-sono/' }],
      },
    },
    {
      kind: 'text',
      // provisional: one-line pointer to Come lavoro on Servizi (facts: D-032).
      section: {
        id: 'come-lavoro',
        title: 'Come lavoro',
        paragraphs: [
          'Si parte da una chiamata iniziale gratuita e da una proposta con scopo, tempi e costo.',
          'Lavoro in presenza a Brescia e provincia e da remoto in tutta Italia.',
        ],
        links: [{ label: 'I quattro passi, nella pagina Servizi', href: '/servizi/#come-lavoro' }],
      },
    },
    {
      kind: 'text',
      // provisional: related links; the sentence points to case 1 with its approved wording.
      section: {
        id: 'continua',
        title: 'Continua da qui',
        paragraphs: [
          'Se il software ruota attorno a un assistente AI interno, con tutti i componenti ospitati in proprio, trovi un caso reale nella pagina sull\'AI aziendale.',
        ],
        links: [
          { label: 'AI aziendale: on-premise o cloud?', href: '/servizi/ai-aziendale-on-premise-o-cloud/' },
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
