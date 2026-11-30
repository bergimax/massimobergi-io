import type { Contact, ContattiContent } from '../types';
import { chrome } from './chrome';

// Italian copy of the Contatti page (D-046): the former Contact section of the Home, moved unchanged.
// No form markup: the form is published only when its endpoint is live (D-017); until then the public email is shown.
// Strings marked `provisional` are new (D-040).

const contact: Contact = {
  id: 'contatti',
  title: 'Contatti',
  intro: 'Parliamone: scrivimi due righe su cosa ti serve.',
  emailLabel: 'Email',
  replyTime: 'Ti rispondo entro 24 ore lavorative.',
  freeCall: 'La prima chiamata è gratuita.',
  areaLabel: 'Dove lavoro',
  area: 'In presenza a Brescia e provincia; in Lombardia e nelle zone limitrofe solo saltuariamente; da remoto in tutta Italia.',
  profilesLabel: 'Profili',
  privacyLink: { label: 'Come tratto i tuoi dati', href: '/privacy/' },
};

export const contatti: ContattiContent = {
  lang: 'it',

  // provisional: title and description of the page.
  meta: {
    title: "Contatti — Massimo Bergi, Consulente IT e AI",
    description:
      "Scrivi a Massimo Bergi, consulente IT e AI a Brescia: la prima chiamata è gratuita e la risposta arriva entro 24 ore lavorative.",
    ogLocale: 'it_IT',
  },

  chrome,

  structured: {
    jobTitle: 'Consulente IT e AI',
  },

  // provisional: h1 and one-sentence lead, built from the existing button label and the free first call.
  intro: {
    id: 'intro',
    title: "Contattami",
    text: "Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita.",
  },

  contact,
};
