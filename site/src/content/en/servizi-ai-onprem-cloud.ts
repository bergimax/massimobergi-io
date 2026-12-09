import type { SearchPageContent, ServiceItem } from '../types';
import { chrome } from './chrome';
import { servizi, casesFull } from './servizi';

// English page /en/services/on-premise-or-cloud-ai/ (task 026). Same content as the Italian page
// (src/content/it/servizi-ai-onprem-cloud.ts); the service block and the case are the approved Servizi texts.
// New copy is marked `provisional` (D-040) and waits for the review R-011.

const { link: _link, ...service }: ServiceItem = servizi.services.items[0];

export const serviziAiOnPremCloud: SearchPageContent = {
  lang: 'en',

  // provisional: title and description.
  meta: {
    title: 'AI for companies: on-premise or cloud? — Massimo Bergi',
    description:
      'An internal AI assistant for your company: on-premise or cloud? How I work and a real case with Open WebUI, Ollama and Qdrant. Free quote.',
    ogLocale: 'en_GB',
  },

  chrome,
  structured: { jobTitle: 'IT and AI Consultant' },

  // provisional: h1 and answer-first lead.
  intro: {
    id: 'intro',
    title: 'AI for companies: on-premise or cloud?',
    text: "I'm Massimo Bergi, an IT and AI consultant in Brescia: I help companies get an internal AI assistant, with all components self-hosted, and decide whether to install it on-premises or in the cloud. In a recent project, the choice between the two solutions came after carefully analysing the costs and benefits of both.",
  },

  sections: [
    {
      kind: 'text',
      // provisional: h2, two neutral definitions in plain words, no pros/cons.
      section: {
        id: 'on-premise-cloud',
        title: 'What on-premises and cloud mean',
        paragraphs: [
          "On-premises: the system runs on the company's own servers.",
          "Cloud: the system runs on a provider's servers, which you reach over the internet.",
        ],
      },
    },
    {
      kind: 'service',
      // provisional: h2 and intro of the block; the block itself is the approved Servizi text.
      heading: {
        id: 'what-i-do',
        title: 'What I do',
        intro: 'The AI implementation service, with all components self-hosted, as in the case below.',
      },
      item: service,
    },
    {
      kind: 'case',
      // provisional: h2 and intro; the card is the approved case 1 of the Servizi page.
      cases: {
        id: 'case',
        title: 'A real case',
        intro: 'A project told without names: the client is a company.',
        items: [casesFull.items[0]],
      },
    },
    {
      kind: 'text',
      // provisional: one-line pointer to How I work on Servizi.
      section: {
        id: 'how-i-work',
        title: 'How I work',
        paragraphs: ['It starts with a free initial call and a proposal with scope, timing and cost.'],
        links: [{ label: 'The four steps, on the Services page', href: '/en/services/#how-i-work' }],
      },
    },
    {
      kind: 'text',
      // provisional: related links; the training sentence reuses the contents of the Advanced AI programme.
      section: {
        id: 'next',
        title: 'Where to go next',
        paragraphs: [
          'If your team wants to learn to use local models for confidential data, there is the Advanced AI training programme.',
          'The programme also teaches how to assess the costs and risks of AI.',
        ],
        links: [
          { label: 'Training: Advanced AI', href: '/en/training/#advanced-ai' },
          { label: 'Custom software development in Brescia', href: '/en/services/custom-software-development/' },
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
