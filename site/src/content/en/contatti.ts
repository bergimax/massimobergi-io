import type { Contact, ContactFormContent, ContattiContent } from '../types';
import { chrome } from './chrome';
import { home } from './home';
import { programmeCore } from './programmes';

// English copy of the Contatti page (D-046): the former Contact section of the Home, moved unchanged.
// The form (content below) is rendered only when `contactFormLive` is true (D-017); until then the public email is shown.
// Strings marked `provisional` are new (D-040).

const contact: Contact = {
  id: 'contact',
  title: '',
  emailLabel: 'Email',
  phoneLabel: 'Phone',
  pecLabel: 'PEC',
  replyTime: 'I reply within 24 working hours.',
  freeCall: 'The first call is free.',
  areaLabel: 'Where I work',
  area: 'In person in Brescia and its province; in Lombardy and neighbouring areas only occasionally; remotely across Italy.',
  profilesLabel: 'Profiles',
  privacyLink: { label: 'How I handle your data', href: '/en/privacy/' },
};

const form: ContactFormContent = {
  id: 'form',
  // provisional (R-012): all form copy below.
  title: 'Write to me here',
  intro: 'Tell me in a few lines what you need: I will reply myself.',
  labels: {
    name: 'Name',
    email: 'Email',
    organisation: 'Organisation',
    phone: 'Phone',
    requestType: 'What do you need?',
    message: 'Message',
    honeypot: 'Leave this field empty',
  },
  optional: ' (optional)',
  optionalPhone: ' (optional)',
  chooseType: 'Choose a topic',
  requestTypes: { ai: 'AI', 'it-support': 'IT consulting', development: 'Software development', training: 'Training', other: 'Other' },
  consentBefore: 'I have read the ',
  consentLink: 'privacy policy',
  consentAfter: ' and agree to my data being used to contact me back.',
  submit: 'Send the request',
  noscript: 'The form needs JavaScript. You can write to me directly at',
  messages: {
    required: 'This field is required.',
    email: 'Check the email address.',
    phone: 'Use only digits, spaces and the symbols + ( ) . - /',
    consent: 'You need to agree to send the request.',
    invalid: 'Check the highlighted fields.',
    sending: 'Sending…',
    success: 'Thank you, I have received your request. I reply within 24 working hours.',
    error: 'I could not send the request. Please write to me at',
    limited: 'You have sent too many requests in a short time. Try again later or write to me at',
    programmePrefix: 'I would like to receive the programme: ',
  },
  programmes: Object.fromEntries(programmeCore.map((p) => [p.id, p.name])),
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
    areaServed: home.structured.areaServed,
  },

  // provisional: h1 and one-sentence lead, built from the existing button label and the free first call.
  intro: {
    id: 'intro',
    title: "Get in touch",
    text: "Send me a couple of lines about what you need: the first call is free.",
    // provisional (task 060): territory line under the intro, same meaning as `contact.area`.
    credibility: 'I work in person in Brescia and its province (in Lombardy and neighbouring areas only occasionally) and remotely across Italy.',
  },

  contact,

  form,
};
