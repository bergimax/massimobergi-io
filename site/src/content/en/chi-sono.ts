import type { About, ChiSonoContent } from '../types';
import { chrome } from './chrome';

// English copy of the Chi sono page (D-046): the former About section of the Home, moved unchanged.
// No portrait (D-022: the photo is not delivered). Strings marked `provisional` are new (D-040).

const about: About = {
  id: 'about',
  title: 'About me',
  lead: "I'm Massimo Bergi, a freelance IT and AI consultant in Brescia.",
  bio: "Master's graduate in Computer Engineering, with more than ten years of technical experience in complex systems, networks and software development. I help companies and schools use AI and technology in a practical way, adapting to their context, as well as doing development and training.",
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
    { title: 'Google: Prompting Essentials (Specialization)', href: 'https://www.coursera.org/account/accomplishments/specialization/2DFWAFM7A74V' },
    { title: 'Google: Use AI Responsibly', href: 'https://www.coursera.org/account/accomplishments/verify/55D05HIC5Z6J' },
    { title: 'Google: IT Automation with Python (Specialization)', href: 'https://www.coursera.org/account/accomplishments/specialization/GL5SHL762CZ6' },
    { title: 'Google: Architecting with Google Kubernetes Engine', href: 'https://www.skills.google/public_profiles/6a08f5d8-0b59-4a11-b21d-0fb78f7dbfd2/badges/6912131' },
    { title: 'MIT Open Learning: Machine Learning with Python', href: 'https://learn.mit.edu/certificate/course/0f270757-663d-4cb1-b36b-b9c850a8b46f' },
    { title: 'DataTalksClub: Machine Learning Zoomcamp', href: 'https://certificate.datatalks.club/ml-zoomcamp/2023/4214a3075560d1bc8ea6d124c9ef4930df8fc83e.pdf' },
    { title: 'DataTalksClub: AI Dev Tools Zoomcamp', href: 'https://certificate.datatalks.club/ai-dev-tools/2026/4214a3075560d1bc8ea6d124c9ef4930df8fc83e.pdf' },
  ],
  languagesLabel: 'Languages',
  languages: 'Italian native, English professional, Spanish elementary.',
  profileLink: {
    label: 'The rest of my career is on LinkedIn',
    href: 'https://www.linkedin.com/in/massimobergi/',
  },
};

export const chiSono: ChiSonoContent = {
  lang: 'en',

  // provisional: title and description of the page. The h1 is the existing section title of `about` (no new wording).
  meta: {
    title: "About — Massimo Bergi, IT and AI Consultant",
    description:
      "Master's graduate in Computer Engineering, more than ten years of technical experience. Skills and career of Massimo Bergi, IT and AI consultant.",
    ogLocale: 'en_GB',
  },

  chrome,

  structured: {
    jobTitle: 'IT and AI Consultant',
    alumniOf: 'Università degli Studi Guglielmo Marconi',
    knowsLanguage: ['it', 'en', 'es'],
  },

  about,
};
