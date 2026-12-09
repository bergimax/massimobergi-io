import type { FormazioneContent, ProgrammeCard } from '../types';
import { site } from '../site';
import { contactFormLive } from '../features';
import { chrome } from './chrome';
import { programmeCore, programmeLabels } from './programmes';

// English copy of the Formazione page: a string-by-string translation of
// src/content/it/formazione.ts, same sections, same order, same number of items.
// Every fact comes from the public facts extract (Confermato, Pubblico = si); tone per
// D-035: professional but warm, first person singular, a direct "you" (D-003 "tu" is
// Italian-specific), British spelling. No price (D-007), no certificate (D-038), no venue
// of his own (D-039), no new claim, number or technology.
// If the Italian page changes (review R-002), re-sync this file in the same fix task.
// Public copy is approved by the maintainer before publishing.

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// "Request this programme": works without the contact form (mailto, public email,
// programme in the subject). It becomes a link to the form once the form exists.
const requestLink = (id: string, name: string) => ({
  label: 'Request this programme',
  href: contactFormLive
    ? `/en/contact/?tipo=training&programma=${id}`
    : `mailto:${site.email}?subject=${encodeURIComponent(`Programme request: ${name}`)}`,
});

const programme = (
  index: number,
  card: Pick<ProgrammeCard, 'audience' | 'contents'>,
): ProgrammeCard => {
  const core = programmeCore[index];
  return {
    id: core.id,
    name: core.name,
    audience: card.audience,
    contentsLabel: 'What we cover',
    contents: card.contents,
    durationLabel: programmeLabels.duration,
    duration: core.duration,
    startLabel: programmeLabels.start,
    start: capitalise(core.start),
    request: requestLink(core.id, core.name),
    requestAriaLabel: `Request this programme: ${core.name}`,
  };
};

const [pInfo, pSec, pAi, pAdv, pItAdv] = programmeCore;

export const formazione: FormazioneContent = {
  lang: 'en',

  meta: {
    title: 'IT and AI Training for Schools and Companies',
    description:
      'IT, cybersecurity and AI courses for schools and companies: online or in person in Brescia and its province, Italy. Materials included.',
    ogLocale: 'en_GB',
  },

  chrome,

  // The courses are taught in Italian (English on request, said in the intro): the English
  // `Course` nodes carry the same `inLanguage` as the Italian ones (R-004 question 3, task 014).
  structured: {
    jobTitle: 'IT and AI Consultant',
    courseInLanguage: 'it',
  },

  intro: {
    id: 'intro',
    title: 'Training for schools and companies',
    text: "I'm Massimo Bergi, an IT and AI consultant in Brescia and its province. I teach five practical courses for schools and companies: basic IT skills, advanced IT skills, cybersecurity basics, AI basics and advanced AI. I am currently teaching an electrical engineering course at a training centre, within the DDif courses. All courses are run online and/or in person. In person, I always come to your company's or school's premises. Courses are taught in Italian; in English on request.",
    credibility:
      'I taught for two years for training organisations: I explain things in plain words and with concrete examples.',
  },

  programmes: {
    id: 'programmes',
    title: 'Five programmes for schools and companies',
    intro:
      'For each programme you will find who it is for, what we cover, how long it lasts (the duration is a reference) and what you need to start.',
    programmes: [
      programme(0, {
        audience: [
          { label: 'For companies', text: 'Administrative and operational staff.' },
          {
            label: 'For schools',
            text: 'Teachers, ATA staff (administrative, technical and auxiliary school staff) and students.',
          },
        ],
        contents: [
          'File management and cloud (online spaces where you save your files).',
          'Email and calendar.',
          'Collaboration tools (Microsoft 365 and Google Workspace): programs for working together on the same documents.',
          'Video conferencing.',
          'Digital tidiness: keeping your files and folders in order.',
          'Informed use of the web.',
        ],
      }),
      programme(1, {
        audience: [
          { label: 'For companies', text: 'All employees.' },
          { label: 'For schools', text: 'Teachers, staff and students.' },
        ],
        contents: [
          'Phishing (fake messages that try to steal data and passwords) and scams, including fake voices and videos created with AI.',
          'Passwords and two-factor authentication (a second check besides the password, for example a code on your phone).',
          'Backups (safety copies of data).',
          'Smartphone and Wi-Fi security.',
          'What to do in case of an incident.',
          'Notions of GDPR (the EU regulation on personal data protection) and NIS2 (the EU cybersecurity directive).',
        ],
      }),
      programme(2, {
        audience: [
          { label: 'For companies', text: 'All roles.' },
          { label: 'For schools', text: 'Teachers and students in their final school years.' },
        ],
        contents: [
          'What generative AI is: artificial intelligence that creates text, images and other content from your request.',
          'Tools: ChatGPT, Claude, Copilot, Gemini.',
          'Writing good requests (prompts).',
          'Practical uses at work and in teaching.',
          'Limits and mistakes.',
          'Privacy and confidential data.',
          'Internal rules of use: the rules on how to use AI in your company or your school.',
          'AI literacy obligation (AI Act, art. 4): the rule of the AI Act, the EU law on AI, which asks organisations to make sure the people who use AI acquire basic AI skills.',
        ],
      }),
      programme(3, {
        audience: [
          { label: 'For companies', text: 'Technical teams, managers and professionals.' },
          { label: 'For schools', text: 'IT teachers and Italian technical secondary schools (istituti tecnici).' },
        ],
        contents: [
          'Automations with n8n or Make (tools that get the computer to do repetitive tasks and connect different programs).',
          'AI agents (programs that use AI to complete a task).',
          "Search across company documents (RAG): getting the AI to find answers in the company's documents.",
          'Integration with APIs (the connections that let different programs exchange data).',
          'AI-assisted development: writing software with the help of AI.',
          'Costs and risks.',
          'Local models for confidential data: AI models that run on your own computers, without sending the data to outside services.',
        ],
      }),
      programme(4, {
        audience: [
          { label: 'For companies', text: 'Employees and teams who already have the basics of IT and want to go further.' },
          { label: 'For schools', text: 'Teachers and students who already have the basics of IT.' },
        ],
        contents: [
          'Networks: how a company network and a home network work, Wi-Fi, VPN (a protected connection to a network from a distance) and firewalls (the filter that controls what enters and leaves the network).',
          'Linux and the command line: using the most common operating system on servers.',
          'Automating repetitive tasks with small Python programs.',
          'Databases and SQL: the language for reading and managing data stored in tables.',
          'Cloud and containers (Docker): running applications in separate environments.',
          'Security beyond the basics: updates, account management and well-made backups.',
          'Understanding and solving problems: how to look for the cause of a fault.',
        ],
      }),
    ],
  },

  packages: {
    id: 'formats-and-packages',
    title: 'Formats and packages',
    intro:
      'You can choose the format and the package you need. Materials are included in all packages, and every programme has three packages, with separate versions for schools and for companies.',
    formatsLabel: 'The formats',
    formats: [
      'Half-day workshop: a practical session.',
      'Full day.',
      'Structured course in several sessions.',
      'On-the-job support: I work alongside you while you work.',
    ],
    packagesLabel: 'The three packages',
    packages: [
      { name: 'Base package', text: 'Groups of up to 15 people in a company and up to 25 in a school.' },
      {
        name: 'Complete package',
        text: 'A longer path with practical exercises, materials and 30 days of email support.',
      },
      {
        name: 'Custom package',
        text: 'We define it together with a quote. Also for larger groups and tailor-made programmes.',
      },
    ],
  },

  request: {
    id: 'request-the-programme',
    title: 'Request the programme and a quote',
    intro:
      'Tell me which programme you are interested in and whether you are a school or a company. The first call is free and I reply within 24 working hours.',
    cta: { label: 'Request the programme and a quote', href: contactFormLive ? '/en/contact/?tipo=training' : '/en/contact/' },
    emailLead: 'Or write to me here:',
  },

  faq: {
    id: 'faq',
    title: 'Frequently asked questions about the training',
    items: [
      {
        question: 'Who are the courses for?',
        answer:
          'The courses are for schools and for companies. Each programme says who it is designed for: for example Basic IT skills is for administrative and operational staff in companies and for teachers, ATA staff (administrative, technical and auxiliary school staff) and students in schools; Advanced AI is for technical teams, managers and professionals and for IT teachers and Italian technical secondary schools (istituti tecnici).',
      },
      {
        question: 'Who teaches the courses?',
        answer:
          "I teach them myself: I'm Massimo Bergi, an IT and AI consultant in Brescia, Italy. I have a master's degree in Computer Engineering and I taught for two years for training organisations.",
      },
      {
        question: 'Do you provide IT training for schools in Brescia?',
        answer:
          "Yes, I'm Massimo Bergi and I provide IT training for schools in Brescia and its province. In person I come to your school's premises, and I can also work online. For schools, depending on the programme, there are courses for teachers, ATA staff (administrative, technical and auxiliary school staff) and students: each programme says who it is designed for.",
      },
      {
        question: 'Is there a cybersecurity course for employees?',
        answer: `Yes: ${pSec.name} is the cybersecurity course for companies, for all employees. It lasts ${pSec.duration} and needs no prior knowledge.`,
      },
      {
        question: 'Are the courses online or in person, and where are they held?',
        answer:
          "The courses are held online and/or in person. In person, I always come to your company's or your school's premises: in Brescia and its province, and in Lombardy and neighbouring areas only occasionally. Online I work with you anywhere in Italy. If you are outside Brescia and its province and want an in-person course, write to me and we'll talk about it.",
      },
      {
        question: 'Which formats and packages are there?',
        answer:
          'The formats are: half-day workshop (a practical session), full day, structured course in several sessions and on-the-job support (I work alongside you while you work). Every programme has three packages, base, complete and custom, with separate versions for schools and companies. The base package is for groups of up to 15 people in a company and 25 in a school; the complete package is a longer path with practical exercises, materials and 30 days of email support; the custom package we define together with a quote.',
      },
      {
        question: 'How long do the courses last?',
        answer: `Each programme has a reference duration: ${pInfo.name} ${pInfo.duration}, ${pSec.name} ${pSec.duration}, ${pAi.name} ${pAi.duration}, ${pAdv.name} ${pAdv.duration}, ${pItAdv.name} ${pItAdv.duration}.`,
      },
      {
        question: 'Do I need any prior knowledge?',
        answer: `For ${pInfo.name}, ${pSec.name} and ${pAi.name} you need no prior knowledge. For ${pAdv.name} you need some basic knowledge. For ${pItAdv.name} you need the basics of IT, for example those of the ${pInfo.name} programme.`,
      },
      {
        question: 'In which language are the courses taught?',
        answer: 'The courses are taught in Italian; in English on request.',
      },
      {
        question: 'Can I customise a course or train larger groups?',
        answer:
          'Yes: there is the custom package, which we define together with a quote. The same goes for groups larger than 15 people in a company or 25 in a school.',
      },
      {
        question: 'How much does it cost and how do I request the programme?',
        answer:
          'It depends on the package: request the programme and a quote. Tell me which course interests you and whether you are a school or a company: the first call is free and I reply within 24 working hours.',
      },
    ],
  },
};
