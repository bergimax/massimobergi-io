import type { Cases, HowIWork, ServiziContent, Services } from '../types';
import { chrome } from './chrome';

// English copy of the Servizi page (D-046). The blocks `services`, `howIWork` and `cases` are moved
// unchanged from the former Home (src/content/it/home.ts); every fact comes from the public facts extract.
// Strings marked `provisional` are new (D-040) and wait for the review R-010.

const services: Services = {
  id: 'services',
  title: 'Services for companies',
  intro:
    "I work with companies in three areas: AI, IT consulting and revamping, and custom software development. For each service I tell you up front what's included and what you receive at the end.",
  items: [
    {
      name: 'AI implementation',
      includeLabel: "What's included",
      include:
        'Internal AI assistants, automations and, where needed, integrations with the systems the company already uses.',
      deliveryLabel: 'What you receive',
      delivery: 'A working, documented assistant or automation, with training on how to use it and, if needed, support after delivery.',
      forLabel: 'For',
      forWho: 'Companies',
      note: 'Free quote.',
      // provisional (task 026, D-040): link label.
      link: { label: 'Read more: AI for companies, on-premise or cloud', href: '/en/services/on-premise-or-cloud-ai/' },
    },
    {
      name: 'IT consulting and system revamping',
      includeLabel: "What's included",
      include:
        'Consulting on Linux and Windows systems, networks and IT security, and revamping: upgrading obsolete systems to newer technologies.',
      deliveryLabel: 'What you receive',
      delivery: 'A configured or upgraded system, with a report and documentation.',
      forLabel: 'For',
      forWho: 'Companies',
      note: 'Free quote.',
    },
    {
      name: 'Custom software development',
      includeLabel: "What's included",
      include: 'Four types of project:',
      includeList: [
        'Automations and integrations: getting the computer to do repetitive tasks and getting programs to talk to each other (Python, n8n or Make, API).',
        'AI applications and agents: programs that use AI to complete a task (Claude, Claude Agent SDK, ChatGPT, Gemini).',
        'Web apps and APIs: applications you use from the browser and the connections with other systems (Python, JavaScript, SQL databases).',
        "Data analysis and dashboards: the company's data read and summarised in clear pages (Python, SQL).",
      ],
      deliveryLabel: 'What you receive',
      delivery: 'The software delivered with its code, documentation, and support at the start and in production.',
      forLabel: 'For',
      forWho: 'Companies',
      note: 'Free quote.',
      // provisional (task 026, D-040): link label.
      link: { label: 'Read more: custom software development in Brescia', href: '/en/services/custom-software-development/' },
    },
  ],
};

const howIWork: HowIWork = {
  id: 'how-i-work',
  title: 'How I work',
  // provisional (task 060): territory sentence added to the intro.
  intro: 'Four steps: from the first call to support after delivery. I work in person in Brescia and its province and remotely across Italy.',
  steps: [
    { title: 'Free initial call', text: 'We talk so that I can understand what you need and how that request currently works.' },
    {
      title: 'Proposal with scope, timing and cost',
      text: "I write up what I'll do, how I'll do it, how long it will take and what it will cost.",
    },
    { title: 'Delivery', text: 'I do the work we agreed on.' },
    {
      title: 'Support after delivery',
      text: 'After delivery I stay available for support, either on call or under a contract.',
    },
  ],
};

export const casesFull: Cases = {
  id: 'cases',
  title: 'Projects',
  intro: 'Two projects for companies, told without names, and two personal projects with public code.',
  items: [
    {
      title: 'Internal AI assistant with Open WebUI, Ollama and Qdrant',
      meta: 'Two-month collaboration as an AI Engineer, October-November 2026',
      problemLabel: 'Problem',
      problem:
        'A company wanted an internal AI assistant, with all components self-hosted (no external AI service), and had to decide whether to install it on-premises, that is on its own servers, or in the cloud, with a solution designed to scale.',
      solutionLabel: 'Solution',
      solution:
        'I did a cost-benefit analysis of on-premises versus cloud, then developed the assistant with Open WebUI, with the language models running locally with Ollama and with the Qdrant vector database (a store that lets you search documents by meaning). Every critical choice was discussed and agreed with the company, and only then did I proceed with the setup along the chosen lines.',
      statusLabel: 'Status',
      status: 'In production, sized in both hardware and software to scale up to about 40 employee users.',
    },
    {
      title: 'Management software for staff shift rotation',
      problemLabel: 'Problem',
      problem:
        "A company needed to organise the rotation of its staff's working hours according to people's availability and the company's needs.",
      solutionLabel: 'Solution',
      solution:
        'I built management software that creates the rotation starting from availability and needs, in a dynamic and scalable way.',
      statusLabel: 'Status',
      status: 'In production.',
    },
    {
      // provisional: personal project taken from the public repository README (task 063); copy awaits the maintainer's approval (D-040).
      title: 'Predictive maintenance with machine learning',
      meta: 'Personal project, with public code on GitHub',
      problemLabel: 'Problem',
      problem:
        'Unplanned machine downtime is one of the main causes of loss in manufacturing: the goal was to estimate in advance the probability of failure of an industrial milling machine from sensor data.',
      solutionLabel: 'Solution',
      solution:
        'I analysed a public predictive-maintenance dataset, compared several models and chose an XGBoost model, evaluated on imbalanced data with suitable metrics such as PR-AUC, recall and precision. The model is served by a web service (a Flask REST API) in a Docker container, deployed in the cloud.',
      statusLabel: 'Status',
      status: 'Completed and online, with service tests and a deployment guide.',
      summary:
        'Machine learning model that estimates the failure probability of an industrial machine from sensor data, served as a web service in a Docker container and put online.',
      link: { label: 'The code on GitHub', href: 'https://github.com/bergimax/ml-zoomcamp-predictive-maintenance' },
    },
    {
      // provisional: personal project taken from the public repository README (task 063, D-058); copy awaits the maintainer's approval (D-040).
      title: 'Futures volatility forecasting with machine learning',
      meta: 'Personal project, with public code on GitHub',
      problemLabel: 'Problem',
      problem:
        'Volatility, that is how much a price moves in a day, is the starting point of risk management: sizing positions and setting stops requires knowing in advance how wide the next session will be.',
      solutionLabel: 'Solution',
      solution:
        'I collected the daily data of four futures (the S&P 500 index, the Nasdaq 100 index, WTI crude oil and gold), built the features and compared simple and machine learning models with a strictly temporal validation. The chosen model is served by a web service (a Flask REST API) in a Docker container, with Kubernetes manifests.',
      statusLabel: 'Status',
      status: 'Completed: service tested locally with Docker and Kubernetes.',
      summary:
        'Machine learning model that forecasts the next-session volatility of four futures, served as a web service in a Docker container.',
      link: { label: 'The code on GitHub', href: 'https://github.com/bergimax/futures-volatility-forecast' },
    },
  ],
};

// Compact cards for the Servizi page (task 036): the full cases live on the two child pages, so the
// text is not repeated. Summaries only reuse words of the approved cases (D-030, D-034).
const cases: Cases = {
  ...casesFull,
  items: [
    { ...casesFull.items[0], summary: 'Internal AI assistant with all components self-hosted, chosen after a cost-benefit analysis of on-premises versus cloud.', link: { label: 'The full case: AI for companies, on-premise or cloud', href: '/en/services/on-premise-or-cloud-ai/#case' } },
    { ...casesFull.items[1], summary: 'Management software that builds the staff shift rotation starting from availability and needs. In production.', link: { label: 'The full case: custom software development', href: '/en/services/custom-software-development/#example' } },
    casesFull.items[2],
    casesFull.items[3],
  ],
};

export const servizi: ServiziContent = {
  lang: 'en',

  // provisional: title and description of the page (search target "consulenza IT aziende Brescia", D-037, D-051).
  meta: {
    title:
      'IT consulting, AI and software in Brescia — Massimo Bergi',
    description:
      'AI implementation, IT consulting and system revamping and custom software development for companies in Brescia and its province. Free quote.',
    ogLocale: 'en_GB',
  },

  chrome,

  structured: {
    jobTitle: 'IT and AI Consultant',
  },

  // provisional: h1 and one-sentence lead, built from the existing words "Servizi", "Come lavoro" and the Casi intro.
  intro: {
    id: 'intro',
    title: 'Services',
    text: 'What I do for companies, how I work two projects for companies told anonymously and a personal project.',
  },

  services,
  howIWork,
  cases,

  // provisional (task 043, R-013 Q2, D-040): short FAQ, answers only from the facts (services, first call,
  // territory, free quote); no price, no figure.
  faq: {
    id: 'faq',
    title: 'Frequently asked questions about the services',
    items: [
      {
        question: 'What services do you offer to companies?',
        answer:
          "I'm Massimo Bergi and I work with companies in three areas: AI implementation, IT consulting and revamping (upgrading obsolete systems to newer technologies), and custom software development. For each service I tell you up front what's included and what you receive at the end.",
      },
      {
        question: 'How does the first call work?',
        answer:
          "The first call is free: we talk to understand what you need. Then I write you a proposal with scope, timing and cost.",
      },
      {
        question: 'Do you work outside Brescia?',
        answer:
          'Yes. I work in person in Brescia and its province, and in Lombardy and neighbouring areas only occasionally. Remotely I work with companies across Italy.',
      },
      {
        question: 'How much does a project cost?',
        answer:
          'The quote is free: after the first call you receive a proposal with scope, timing and cost.',
      },
    ],
  },

  // provisional: lead sentence of the call to action, from the existing contact intro and "first call is free".
  // The button label is the existing "Let's talk".
  request: {
    id: 'lets-talk',
    title: "Let's talk",
    intro: 'Send me a couple of lines about what you need: the first call is free.',
    cta: { label: "Let's talk", href: '/en/contact/' },
  },
};
