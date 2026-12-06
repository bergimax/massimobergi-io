import type { SearchPageContent, ServiceItem } from '../types';
import { chrome } from './chrome';
import { servizi, casesFull } from './servizi';
import { home } from './home';

// English page /en/services/custom-software-development/ (task 026). Same content as the Italian page
// (src/content/it/servizi-software.ts); the service block and case 2 are the approved Servizi texts.
// New copy is marked `provisional` (D-040) and waits for the review R-011.

const { link: _link, ...service }: ServiceItem = servizi.services.items[2];

export const serviziSoftware: SearchPageContent = {
  lang: 'en',

  // provisional: title and description.
  meta: {
    title: 'Custom software development in Brescia — Massimo Bergi',
    description:
      'Automations, AI applications and agents, web apps and APIs, dashboards for companies in Brescia. Code and documentation included. Free quote.',
    ogLocale: 'en_GB',
  },

  chrome,
  structured: { jobTitle: 'IT and AI Consultant', areaServed: home.structured.areaServed },

  // provisional: h1 and answer-first lead.
  intro: {
    id: 'intro',
    title: 'Custom software development in Brescia',
    text: 'Custom software development for companies in Brescia and its province: from management software to automations, I deliver the software with its code, documentation and initial support.',
  },

  sections: [
    {
      kind: 'service',
      // provisional: h2 and intro of the block; the block itself is the approved Servizi text.
      heading: {
        id: 'what-i-can-build',
        title: 'What I can build',
        intro: 'The four types of project, with the technologies I use, and what you receive at the end.',
      },
      item: service,
    },
    {
      kind: 'case',
      // provisional: h2 and intro; the card is the approved case 2 of the Servizi page ("In testing", no result).
      cases: {
        id: 'example',
        title: 'An example',
        intro: 'A project told without names: the client is a company.',
        items: [casesFull.items[1]],
      },
    },
    {
      kind: 'text',
      // provisional: the approved short bio sentence.
      section: {
        id: 'where-i-come-from',
        title: 'Where I come from',
        paragraphs: [
          "I have a master's degree in Computer Engineering and more than ten years of technical experience with complex systems, networks and software development.",
        ],
        links: [{ label: 'About me', href: '/en/about/' }],
      },
    },
    {
      kind: 'text',
      // provisional: one-line pointer to How I work on Servizi.
      section: {
        id: 'how-i-work',
        title: 'How I work',
        paragraphs: [
          'It starts with a free initial call and a proposal with scope, timing and cost.',
          'I work in person in Brescia and its province and remotely across Italy.',
        ],
        links: [{ label: 'The four steps, on the Services page', href: '/en/services/#how-i-work' }],
      },
    },
    {
      kind: 'text',
      // provisional: related links; the sentence points to case 1 with its approved wording.
      section: {
        id: 'next',
        title: 'Where to go next',
        paragraphs: [
          'If the software revolves around an internal AI assistant, with all components self-hosted, you can read a real case on the page about AI for companies.',
        ],
        links: [
          { label: 'AI for companies: on-premise or cloud?', href: '/en/services/on-premise-or-cloud-ai/' },
          { label: 'All services', href: '/en/services/' },
        ],
      },
    },
  ],

  // provisional: lead of the call to action (same as Servizi); the button is the existing "Let's talk".
  request: {
    id: 'lets-talk',
    title: "Let's talk",
    intro: 'Send me a couple of lines about what you need: the first call is free.',
    cta: { label: "Let's talk", href: '/en/contact/' },
  },
};
