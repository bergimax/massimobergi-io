import type { Contact, ContactFormContent, ContattiContent } from '../types';
import { chrome } from './chrome';
import { home } from './home';
import { programmeCore } from './programmes';

// Italian copy of the Contatti page (D-046): the former Contact section of the Home, moved unchanged.
// The form (content below) is rendered only when `contactFormLive` is true (D-017); until then the public email is shown.
// Strings marked `provisional` are new (D-040).

const contact: Contact = {
  id: 'contatti',
  title: '',
  emailLabel: 'Email',
  phoneLabel: 'Telefono',
  pecLabel: 'PEC',
  replyTime: 'Ti rispondo entro 24 ore lavorative.',
  freeCall: 'La prima chiamata è gratuita.',
  areaLabel: 'Dove lavoro',
  area: 'In presenza a Brescia e provincia; in Lombardia e nelle zone limitrofe solo saltuariamente; da remoto in tutta Italia.',
  profilesLabel: 'Profili',
  privacyLink: { label: 'Come tratto i tuoi dati', href: '/privacy/' },
};

const form: ContactFormContent = {
  id: 'modulo',
  // provisional (R-012): all form copy below.
  title: 'Scrivimi dal modulo',
  intro: 'Raccontami in poche righe cosa ti serve: ti rispondo io.',
  labels: {
    name: 'Nome',
    email: 'Email',
    organisation: 'Organizzazione',
    phone: 'Telefono',
    requestType: 'Di cosa hai bisogno?',
    message: 'Messaggio',
    honeypot: 'Lascia vuoto questo campo',
  },
  optional: ' (facoltativa)',
  optionalPhone: ' (facoltativo)',
  chooseType: 'Scegli un argomento',
  requestTypes: { ai: 'AI', 'it-support': 'Consulenza IT', development: 'Sviluppo software', training: 'Formazione', other: 'Altro' },
  consentBefore: "Ho letto l'",
  consentLink: 'informativa sulla privacy',
  consentAfter: " e sono d'accordo che usi i miei dati per rispondermi.",
  submit: 'Invia la richiesta',
  noscript: 'Per usare il modulo serve JavaScript. Puoi scrivermi direttamente a',
  messages: {
    required: 'Questo campo è obbligatorio.',
    email: "Controlla l'indirizzo email.",
    phone: 'Usa solo cifre, spazi e i simboli + ( ) . - /',
    consent: 'Per inviare la richiesta devi acconsentire.',
    invalid: 'Controlla i campi segnalati.',
    sending: 'Invio in corso…',
    success: 'Grazie, ho ricevuto la tua richiesta. Ti rispondo entro 24 ore lavorative.',
    error: 'Non sono riuscito a inviare la richiesta. Scrivimi a',
    limited: 'Hai inviato troppe richieste in poco tempo. Riprova più tardi o scrivimi a',
    programmePrefix: 'Vorrei ricevere il programma: ',
  },
  programmes: Object.fromEntries(programmeCore.map((p) => [p.id, p.name])),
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
    areaServed: home.structured.areaServed,
  },

  // provisional: h1 and one-sentence lead, built from the existing button label and the free first call.
  intro: {
    id: 'intro',
    title: "Contattami",
    text: "Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita.",
    // provisional (task 060): territory line under the intro, same meaning as `contact.area`.
    credibility: 'Lavoro in presenza a Brescia e provincia (in Lombardia e nelle zone limitrofe solo saltuariamente) e da remoto in tutta Italia.',
  },

  contact,

  form,
};
