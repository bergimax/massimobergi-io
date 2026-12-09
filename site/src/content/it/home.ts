import type { HomeContent } from '../types';
import { chrome } from './chrome';
import { servizi } from './servizi';
import { chiSono } from './chi-sono';

// Italian copy of the Home (D-046: light Home). Every fact comes from the public facts extract
// (Confermato, Pubblico = si); tone per D-003/D-035: informal "tu", first person.
// Strings marked `provisional` are new (D-040) and wait for the review R-010.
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
    // Maintainer's own text (chat 2026-12-06), replaces the R-013 Q1 sentence and the value sentence.
    subtitle:
      "Sono Massimo Bergi, consulente IT e AI freelance. Affianco aziende e scuole con servizi di consulenza, sviluppo e formazione, garantendo che l'infrastruttura tecnologica funzioni in modo solido e affidabile. Opero in presenza a Brescia e provincia (in Lombardia solo saltuariamente) e da remoto in tutta Italia.",
    primaryCta: { label: 'Parliamone', href: '/contatti/' },
    secondaryCta: { label: 'Scopri la formazione', href: '/formazione/' },
  },

  // provisional: the section title "Cosa faccio", the card link labels and the title of card 3, which merges
  // the two existing service names. The descriptions are existing sentences: the first sentence of the AI
  // service, the former Training intro, the first sentence of the IT service plus the delivery sentence of the
  // software service.
  serviceCards: {
    id: 'cosa-faccio',
    title: 'Cosa faccio',
    items: [
      {
        title: servizi.services.items[0].name,
        text: "Assistenti AI interni, automazioni, modelli di ML ed integrazioni con i sistemi che l'azienda usa già.",
        link: { label: "Scopri l'implementazione AI", href: '/servizi/' },
      },
      {
        title: 'Formazione',
        text: 'Quattro corsi per le scuole e per le aziende. Docente di elettrotecnica, sicurezza elettrica e informatica.',
        link: { label: 'Vedi la formazione', href: '/formazione/' },
      },
      {
        title: 'Consulenza IT e sviluppo software',
        text: "Consulenza per reti, sicurezza informatica e revamping: l'aggiornamento di sistemi obsoleti verso le tecnologie più recenti. Il software viene consegnato con il codice, la documentazione e il supporto iniziale.",
        link: { label: 'Scopri consulenza e sviluppo', href: '/servizi/' },
      },
    ],
  },

  // The text is the approved short bio (D-009), the same string as on Chi sono.
  // provisional: the section title and the link label.
  aboutNote: {
    id: 'su-di-me',
    title: 'Chi sono',
    text: chiSono.about.bio,
    link: { label: 'Leggi il mio percorso', href: '/chi-sono/' },
  },

  structured: {
    jobTitle: 'Consulente IT e AI',
    brandName: 'Massimo Bergi',
    catalogName: 'Servizi e formazione',
    areaServed: [
      { type: 'AdministrativeArea', name: 'Brescia e provincia' },
      // provisional (task 060): visible in the intro as "da remoto in tutta Italia". Lombardia is not listed ("solo saltuariamente").
      { type: 'Country', name: 'Italia' },
    ],
    locality: 'Lumezzane',
    region: 'BS',
  },
};
