import type { HomeContent } from '../types';
import { chrome } from './chrome';
import { programmeCore, programmeLabels } from './programmes';

// English copy of the Home: a field-by-field translation of src/content/it/home.ts.
// Every fact comes from the public facts extract (Confermato, Pubblico = si); tone per
// D-035: professional but warm, first person singular, a direct "you" (D-003 "tu" is
// Italian-specific), British spelling. No new fact, claim, number or technology.
// If the Italian Home changes (review R-001), re-sync this file in the same fix task.
// Public copy is approved by the maintainer before publishing.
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
    subtitle: 'Consulting, development and training for companies and schools in Brescia and its province',
    valueSentence:
      'I bring AI and technical skills to companies and schools, and I make sure the infrastructure works.',
    primaryCta: { label: "Let's talk", href: '#contact' },
    secondaryCta: { label: 'Explore the training', href: '/en/training/' },
  },

  services: {
    id: 'services',
    title: 'Services for companies',
    intro:
      "I work with companies in three areas: AI, IT support and consulting, and custom software development. For each service I tell you up front what's included and what you receive at the end.",
    items: [
      {
        name: 'AI implementation',
        includeLabel: "What's included",
        include:
          'Internal AI assistants, automations (repetitive tasks that the computer does on its own) and integrations with the systems the company already uses (getting different programs to talk to each other).',
        deliveryLabel: 'What you receive',
        delivery: 'A working, documented assistant or automation, with training on how to use it.',
        forLabel: 'For',
        forWho: 'Companies',
        note: 'Free quote.',
      },
      {
        name: 'IT support and consulting',
        includeLabel: "What's included",
        include: 'Management of systems, networks and IT security.',
        deliveryLabel: 'What you receive',
        delivery: 'A solved issue or a configured system, with a report and documentation.',
        forLabel: 'For',
        forWho: 'Companies',
        note: 'Free quote.',
      },
      {
        name: 'Custom software development',
        includeLabel: "What's included",
        include: 'Four types of project:',
        includeList: [
          'Automations and integrations: getting the computer to do repetitive tasks and getting programs to talk to each other (Python, n8n or Make, API: the connections that let different programs exchange data).',
          'AI applications and agents: programs that use AI to complete a task (Claude, Claude Agent SDK).',
          'Web apps and APIs: applications you use from the browser and the connections with other systems (Python, JavaScript, SQL databases: data stores organised in tables).',
          "Data analysis and dashboards: the company's data read and summarised in clear pages (Python, SQL).",
        ],
        deliveryLabel: 'What you receive',
        delivery: 'The software delivered with its code, documentation and initial support.',
        forLabel: 'For',
        forWho: 'Companies',
        note: 'Free quote.',
      },
    ],
  },

  training: {
    id: 'training',
    title: 'Training for schools and companies',
    intro: 'Four courses for schools and companies.',
    programmes: [
      {
        name: programmeCore[0].name,
        audience: 'Companies: administrative and operational staff. Schools: teachers, ATA staff (administrative, technical and auxiliary school staff), students.',
        description:
          'Files and cloud (online spaces where you save your files), email and calendar, collaboration tools, video conferencing and informed use of the web.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[0].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[0].start}`,
      },
      {
        name: programmeCore[1].name,
        audience: 'Companies: all employees. Schools: teachers, staff, students.',
        description:
          'Recognising phishing (fake messages that try to steal data and passwords) and scams (including fake voices and videos created with AI), passwords and two-factor authentication, backups (safety copies of data), what to do in case of an incident.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[1].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[1].start}`,
      },
      {
        name: programmeCore[2].name,
        audience: 'Companies: all roles. Schools: teachers and students in their final school years.',
        description:
          'What generative AI is (artificial intelligence that creates text, images and other content from a request), how to write good requests (prompts) and use it at work and in teaching, with its limits and mistakes and due care with confidential data.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[2].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[2].start}`,
      },
      {
        name: programmeCore[3].name,
        audience:
          'Companies: technical teams, managers, professionals. Schools: IT teachers and Italian technical secondary schools (istituti tecnici).',
        description:
          'Automations with n8n or Make, AI agents, search across company documents, integrations with APIs (the connections that let different programs exchange data), AI-assisted development, costs and risks, local models (AI models that run on the computers of the people who use them, without sending the data to outside services) for confidential data.',
        durationLabel: programmeLabels.duration,
        duration: programmeCore[3].duration,
        prerequisite: `${programmeLabels.start}: ${programmeCore[3].start}`,
      },
    ],
    delivery:
      "Courses are held online and/or in person; in person, I always come to your company's or school's premises. Materials are included.",
    pageLink: { label: 'See programmes and packages', href: '/en/training/' },
  },

  howIWork: {
    id: 'how-i-work',
    title: 'How I work',
    intro: 'Four steps, from the first call to support after delivery.',
    steps: [
      { title: 'Free initial call', text: 'We talk so that I can understand what you need.' },
      {
        title: 'Proposal with scope, timing and cost',
        text: "I write up what I'll do, how long it will take and what it will cost.",
      },
      { title: 'Delivery', text: 'I do the work we agreed on.' },
      {
        title: 'Support after delivery',
        text: 'After delivery I stay available for support.',
      },
    ],
  },

  cases: {
    id: 'cases',
    title: 'Projects',
    intro: 'Two projects, told without names: in both cases the client is a company.',
    items: [
      {
        title: 'Internal AI assistant with Open WebUI, Ollama and Qdrant',
        meta: 'Two-month collaboration as an AI Engineer, October-November 2026',
        problemLabel: 'Problem',
        problem:
          'A company wanted an internal AI assistant, with all components self-hosted (no external AI service), and had to decide whether to install it on-premises, that is on its own servers, or in the cloud.',
        solutionLabel: 'Solution',
        solution:
          'I did a cost-benefit analysis of on-premises versus cloud, then developed the assistant with Open WebUI, with the language models running locally with Ollama and with the Qdrant vector database (a store that lets you search documents by meaning). It is installed in the cloud, with all components self-hosted, and is designed to scale.',
        statusLabel: 'Status',
        status: 'In production in the cloud, sized to scale up to about 40 employee users.',
      },
      {
        title: 'Management software for staff shift rotation',
        problemLabel: 'Problem',
        problem:
          "A company needed to organise the rotation of its staff's working hours according to people's availability and the company's needs.",
        solutionLabel: 'Solution',
        solution:
          'I built management software that creates the rotation starting from availability and needs.',
        statusLabel: 'Status',
        status: 'In testing.',
      },
    ],
  },

  about: {
    id: 'about',
    title: 'About me',
    lead: "I'm Massimo Bergi, a freelance IT and AI consultant in Brescia.",
    bio: "Master's graduate in Computer Engineering, with more than ten years of technical experience in complex systems, networks and software development. I help companies and schools use AI and technology in a practical way, with consulting, development and training.",
    facts: [
      {
        label: 'Education',
        value:
          'I earned a master\'s degree in Computer Engineering (degree class LM-32) at Università degli Studi Guglielmo Marconi, in 2025.',
      },
      {
        label: 'Experience',
        value:
          'More than 10 years of technical experience. From 2014 to 2025 I was a Senior Technical Specialist: team coordination and maintenance of complex technology systems (control, networks, communication).',
      },
      {
        label: 'Teaching',
        value:
          '2 years as a teacher for training organisations, on IFTS software development courses (technical training courses taken after secondary school).',
      },
    ],
    skillsLabel: 'Main skills',
    skills: [
      'Claude and Claude Code',
      'Claude Agent SDK and AI agents',
      'Python',
      'Linux',
      'SQL and databases',
      'Docker and Kubernetes (AWS and Google Cloud)',
      'Machine learning',
      'Networks and IT systems',
    ],
    skillsNote:
      'Linux: an operating system widely used on servers. SQL: the language for reading and managing data stored in tables. Docker and Kubernetes: tools for running applications in separate environments and managing them across several computers. Machine learning: programs that learn from data instead of only following hand-written rules.',
    certificationsLabel: 'Main certifications',
    // Titles are the original English names of the courses (Specialization is the
    // official Coursera spelling).
    certifications: [
      'Google: Prompting Essentials (Specialization)',
      'Google: Use AI Responsibly',
      'Google: IT Automation with Python (Specialization)',
      'Google: Architecting with Google Kubernetes Engine',
      'MIT Open Learning: Machine Learning with Python',
      'DataTalksClub: Machine Learning Zoomcamp',
    ],
    languagesLabel: 'Languages',
    languages: 'Italian native, English professional, Spanish elementary.',
    profileLink: {
      label: 'The rest of my career is on LinkedIn',
      href: 'https://www.linkedin.com/in/massimobergi/',
    },
  },

  contact: {
    id: 'contact',
    title: 'Contact',
    intro: "Let's talk: send me a couple of lines about what you need.",
    emailLabel: 'Email',
    replyTime: 'I reply within 24 working hours.',
    freeCall: 'The first call is free.',
    areaLabel: 'Where I work',
    area: 'In person in Brescia and its province; in Lombardy and neighbouring areas only occasionally; remotely across Italy.',
    profilesLabel: 'Profiles',
    privacyLink: { label: 'How I handle your data', href: '/en/privacy/' },
  },

  structured: {
    jobTitle: 'IT and AI Consultant',
    brandName: 'Massimo Bergi',
    alumniOf: 'Università degli Studi Guglielmo Marconi',
    knowsLanguage: ['it', 'en', 'es'],
    catalogName: 'Services and training',
    serviceTypes: [
      { name: 'AI implementation' },
      { name: 'IT support and consulting' },
      { name: 'Custom software development' },
      { name: 'Training', path: '/en/training/' },
    ],
    areaServed: [
      { type: 'AdministrativeArea', name: 'Brescia and its province' },
      { type: 'AdministrativeArea', name: 'Lombardy' },
      { type: 'Country', name: 'Italy' },
    ],
    locality: 'Lumezzane',
    region: 'BS',
  },
};
