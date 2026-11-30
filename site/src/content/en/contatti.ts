import type { Contact, ContattiContent } from '../types';
import { chrome } from './chrome';

// English copy of the Contatti page (D-046): the former Contact section of the Home, moved unchanged.
// No form markup: the form is published only when its endpoint is live (D-017); until then the public email is shown.
// Strings marked `provisional` are new (D-040).

const contact: Contact = {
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
};

export const contatti: ContattiContent = {
  lang: 'en',

  // provisional: title and description of the page.
  meta: {
    title: "Contact — Massimo Bergi, IT and AI Consultant",
    description:
      "Write to Massimo Bergi, IT and AI consultant in Brescia: the first call is free and he replies within 24 working hours.",
    ogLocale: 'en_GB',
  },

  chrome,

  structured: {
    jobTitle: 'IT and AI Consultant',
  },

  // provisional: h1 and one-sentence lead, built from the existing button label and the free first call.
  intro: {
    id: 'intro',
    title: "Get in touch",
    text: "Send me a couple of lines about what you need: the first call is free.",
  },

  contact,
};
