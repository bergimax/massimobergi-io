import type { HomeContent } from '../types';
import { chrome } from './chrome';
import { servizi } from './servizi';
import { chiSono } from './chi-sono';

// English copy of the Home (D-046: light Home): a field-by-field translation of src/content/it/home.ts.
// Every fact comes from the public facts extract (Confermato, Pubblico = si); tone per D-035: professional
// but warm, first person singular, a direct "you", British spelling. No new fact, claim, number or technology.
// If the Italian Home changes, re-sync this file in the same fix task.
// Strings marked `provisional` are new (D-040) and wait for the review R-010.
export const home: HomeContent = {
  lang: 'en',

  meta: {
    title: 'Massimo Bergi — IT and AI Consultant in Brescia, Italy',
    description:
      'Consulting, development and training on AI and IT for companies and schools in Brescia, Italy, in person and remotely. The first call is free.',
    ogLocale: 'en_GB',
    jsonLdDescription:
      'IT and AI consultant in Brescia. Consulting, development and training for companies and schools.',
  },

  chrome,

  hero: {
    eyebrow: 'IT and AI Consultant · Brescia',
    title: 'Massimo Bergi, IT and AI Consultant',
    // Maintainer's own text (chat 2026-12-06), replaces the R-013 Q1 sentence and the value sentence.
    subtitle:
      "I'm Massimo Bergi, a freelance IT and AI consultant. I work alongside companies and schools with consulting, development and training services, making sure the technology infrastructure works solidly and reliably. I operate in person in Brescia and its province (in Lombardy only occasionally) and remotely across Italy.",
    primaryCta: { label: "Let's talk", href: '/en/contact/' },
    secondaryCta: { label: 'Explore the training', href: '/en/training/' },
  },

  // provisional: the section title "What I do", the card link labels and the title of card 3, which merges
  // the two existing service names. The descriptions are existing sentences: the first sentence of the AI
  // service, the former Training intro, the first sentence of the IT service plus the delivery sentence of the
  // software service.
  serviceCards: {
    id: 'what-i-do',
    title: 'What I do',
    items: [
      {
        title: servizi.services.items[0].name,
        text: 'Internal AI assistants, automations, ML models and integrations with the systems the company already uses.',
        link: { label: "Explore AI implementation", href: '/en/services/' },
      },
      {
        title: 'Training',
        text: 'Four courses for schools and companies. Teacher of electrical engineering, electrical safety and computer science.',
        link: { label: 'See the training', href: '/en/training/' },
      },
      {
        title: 'IT consulting and software development',
        text: 'Consulting on networks, cybersecurity and revamping: upgrading obsolete systems to the latest technologies. The software is delivered with its code, documentation and initial support.',
        link: { label: 'Explore IT consulting and development', href: '/en/services/' },
      },
    ],
  },

  // The text is the approved short bio (D-009), the same string as on Chi sono.
  // provisional: the section title and the link label.
  aboutNote: {
    id: 'about-note',
    title: 'About me',
    text: chiSono.about.bio,
    link: { label: 'Read about my career', href: '/en/about/' },
  },

  structured: {
    jobTitle: 'IT and AI Consultant',
    brandName: 'Massimo Bergi',
    catalogName: 'Services and training',
    areaServed: [
      { type: 'AdministrativeArea', name: 'Brescia and its province' },
      // provisional (task 060): visible in the intro as "remotely across Italy". Lombardy is not listed ("only occasionally").
      { type: 'Country', name: 'Italy' },
    ],
    locality: 'Lumezzane',
    region: 'BS',
  },
};
