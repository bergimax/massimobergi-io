// Shape shared by every language. An English content file must satisfy the same type as
// its Italian twin, so no component needs to change.

export type Lang = 'it' | 'en';

export interface Link {
  label: string;
  href: string;
}

export interface SectionHeading {
  id: string;
  title: string;
  intro?: string;
}

export interface PageMeta {
  title: string;
  description: string;
  ogLocale: string; // e.g. "it_IT"
}

export interface Meta extends PageMeta {
  jsonLdDescription: string;
}

export interface NavItem {
  /** Stable key of the menu item. */
  id: string;
  label: string;
  /** Path of the page (e.g. "/formazione/"); every menu item is a page (D-046). */
  page: string;
}

/** Header, skip link and footer texts, shared by every page of a language. */
export interface Chrome {
  skipLink: string;
  navLabel: string;
  /** Visible and accessible name of the button that opens the side menu. */
  menuButtonLabel: string;
  /** Accessible name of the button that closes the side menu. */
  menuCloseLabel: string;
  /** Brand link label on the Home. */
  brandLabel: string;
  /** Brand link label on the other pages (the link goes to the Home). */
  brandHomeLabel: string;
  nav: NavItem[];
  footerLabel: string;
  footerLocation: string;
  /** Footer link to the privacy policy of this language; omitted while that page does not exist. */
  privacyLink?: Link;
  /** Label of the optional VAT line (shown only when a VAT number is supplied at build time). */
  vatLabel: string;
  languageSwitcherLabel: string;
  /** Alternative text of the shared Open Graph card (og:image:alt, twitter:image:alt). */
  ogImageAlt: string;
}

export interface Hero {
  eyebrow: string;
  title: string; // the h1
  subtitle: string;
  valueSentence?: string;
  primaryCta: Link;
  secondaryCta: Link;
}

export interface ServiceItem {
  name: string;
  includeLabel: string;
  include: string;
  includeList?: string[];
  deliveryLabel: string;
  delivery: string;
  forLabel: string;
  forWho: string;
  note?: string;
  /** Optional link to the deeper page of this service (task 026), shown after the existing text of the block. */
  link?: Link;
}

export interface Services extends SectionHeading {
  items: ServiceItem[];
}

export interface Step {
  title: string;
  text: string;
}

export interface HowIWork extends SectionHeading {
  steps: Step[];
}

export interface CaseItem {
  title: string;
  meta?: string;
  problemLabel: string;
  problem: string;
  solutionLabel: string;
  solution: string;
  statusLabel: string;
  status: string;
  /** Compact card (Servizi page): when set, shown instead of problem/solution/status, with `link` to the full case. */
  summary?: string;
  link?: Link;
}

export interface Cases extends SectionHeading {
  items: CaseItem[];
}

export interface Fact {
  label: string;
  value: string;
}

export interface About extends SectionHeading {
  /** Optional identity line shown before the bio. */
  lead?: string;
  bio: string;
  facts: Fact[];
  skillsLabel: string;
  skills: string[];
  skillsNote?: string;
  certificationsLabel: string;
  /** Each entry may link to the public credential issued by the provider. */
  certifications: { title: string; href?: string }[];
  languagesLabel: string;
  languages: string;
  profileLink: Link;
  portraitAlt?: string;
}

export interface Contact extends SectionHeading {
  emailLabel: string;
  phoneLabel: string;
  pecLabel: string;
  replyTime: string;
  freeCall: string;
  areaLabel: string;
  area: string;
  profilesLabel: string;
  /** Optional link to the privacy policy, shown with the contact details. */
  privacyLink?: Link;
}

/** One of the three cards of the Home. */
export interface ServiceCard {
  title: string;
  text: string;
  link: Link;
}

export interface ServiceCards extends SectionHeading {
  items: ServiceCard[];
}

/** Short note about Massimo on the Home: the approved short bio and a link to Chi sono. */
export interface AboutNote extends SectionHeading {
  text: string;
  link: Link;
}

/** Light Home (D-046): hero, three cards, short note. */
export interface HomeContent {
  lang: Lang;
  meta: Meta;
  chrome: Chrome;
  hero: Hero;
  serviceCards: ServiceCards;
  aboutNote: AboutNote;
  /** Values reused by the JSON-LD graph; all of them are also visible on the page. */
  structured: {
    jobTitle: string;
    brandName: string;
    /** Name of the service catalog in the JSON-LD. */
    catalogName: string;
    areaServed: { type: 'AdministrativeArea' | 'Country'; name: string }[];
    locality: string;
    region: string;
  };
}

/** Servizi page (D-046): intro, services, Come lavoro, Casi, call to action. */
export interface ServiziContent {
  lang: Lang;
  meta: PageMeta;
  chrome: Chrome;
  structured: {
    jobTitle: string;
  };
  intro: PageIntro;
  services: Services;
  howIWork: HowIWork;
  cases: Cases;
  /** Short visible FAQ (task 043); also written as `FAQPage` structured data. */
  faq: FaqSection;
  /** Call to action to Contatti; no email line (the email is on Contatti). */
  request: RequestSection;
}

/** Chi sono page: the About section, its title is the h1. */
export interface ChiSonoContent {
  lang: Lang;
  meta: PageMeta;
  chrome: Chrome;
  structured: {
    jobTitle: string;
    alumniOf: string;
    knowsLanguage: string[];
  };
  about: About;
}

/** Contact form copy (task 030, D-036). Provisional until review R-012. Shown only when `contactFormLive` is true. */
export interface ContactFormContent {
  id: string;
  title: string;
  intro: string;
  labels: {
    name: string;
    email: string;
    organisation: string;
    phone: string;
    requestType: string;
    message: string;
    honeypot: string;
  };
  optional: string; // " (optional)" suffix of the organisation label
  optionalPhone: string; // same for the phone label (separate: Italian gender differs)
  chooseType: string; // first, empty option
  requestTypes: { ai: string; 'it-support': string; development: string; training: string; other: string };
  /** Text before and after the link in the consent label: `${consentBefore}<a>${consentLink}</a>${consentAfter}`. */
  consentBefore: string;
  consentLink: string;
  consentAfter: string;
  submit: string;
  noscript: string; // followed by the public email
  /** Messages used by the small script (the public email is appended to the ones that need it). */
  messages: {
    required: string;
    email: string;
    phone: string;
    consent: string;
    invalid: string;
    sending: string;
    success: string;
    error: string;
    limited: string;
    programmePrefix: string;
  };
  /** Programme slug (from the Formazione links) -> name, for the pre-filled message. */
  programmes: Record<string, string>;
}

/** Contatti page: intro and the Contact section. */
export interface ContattiContent {
  lang: Lang;
  meta: PageMeta;
  chrome: Chrome;
  structured: {
    jobTitle: string;
    /** Same areaServed as the Home ProfessionalService; every name is visible on the page (task 060). */
    areaServed: { type: 'AdministrativeArea' | 'Country'; name: string }[];
  };
  intro: PageIntro;
  contact: Contact;
  form: ContactFormContent;
}

// ---------------------------------------------------------------------------
// Formazione page. The English page (task 007) satisfies `FormazioneContent` too.
// ---------------------------------------------------------------------------

export interface PageIntro {
  id: string;
  title: string; // the h1
  text: string;
  credibility?: string;
}

export interface LabelledText {
  label: string;
  text: string;
}

export interface ProgrammeCard {
  id: string; // stable anchor
  name: string;
  audience: LabelledText[];
  contentsLabel: string;
  contents: string[];
  durationLabel: string;
  duration: string;
  startLabel: string;
  start: string;
  request: Link; // mailto link with the programme in the subject
  requestAriaLabel: string;
}

export interface ProgrammesSection extends SectionHeading {
  programmes: ProgrammeCard[];
}

export interface PackageCard {
  name: string;
  text: string;
}

export interface PackagesSection extends SectionHeading {
  formatsLabel: string;
  formats: string[];
  packagesLabel: string;
  packages: PackageCard[];
}

export interface RequestSection extends SectionHeading {
  cta: Link;
  /** Line before the public email; omitted where the page is not the contact page. */
  emailLead?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSection extends SectionHeading {
  items: FaqItem[];
}

export interface FormazioneContent {
  lang: Lang;
  meta: PageMeta;
  chrome: Chrome;
  /** Values reused by the JSON-LD graph; also visible on the page. */
  structured: {
    jobTitle: string;
    /** Language written on each `Course` node. Left unset, the node carries no `inLanguage`. */
    courseInLanguage?: Lang;
  };
  intro: PageIntro;
  programmes: ProgrammesSection;
  packages: PackagesSection;
  request: RequestSection;
  faq: FaqSection;
}

// ---------------------------------------------------------------------------
// Privacy page. The English page (task 004) must satisfy `PrivacyContent`.
// ---------------------------------------------------------------------------

export interface InlineLink {
  text: string;
  href: string;
  /** External site: rendered with rel="noopener". */
  external?: boolean;
}

/** A piece of running text: plain string or a link. */
export type Inline = string | InlineLink;

export type PolicyBlock =
  | { type: 'p'; parts: Inline[] }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: Inline[][] };

export interface PolicySection {
  /** Stable anchor (id of the section). */
  id: string;
  title: string; // the h2
  blocks: PolicyBlock[];
  /** Last-update line, rendered with a <time> element. `date` is ISO (YYYY-MM-DD). */
  updated?: { label: string; date: string };
}

export interface PrivacyContent {
  lang: Lang;
  meta: PageMeta;
  chrome: Chrome;
  intro: PageIntro;
  sections: PolicySection[];
}

// ---------------------------------------------------------------------------
// Search pages under Servizi (task 026): "AI aziendale on-premise o cloud" and "sviluppo software su misura".
// ---------------------------------------------------------------------------

/** A text section: h2, short paragraphs and an optional list of links. */
export interface TextSection extends SectionHeading {
  paragraphs: string[];
  links?: Link[];
}

export type SearchSection =
  | { kind: 'text'; section: TextSection }
  /** One service block (the approved Servizi text, reused) under its own h2. */
  | { kind: 'service'; heading: SectionHeading; item: ServiceItem }
  /** One anonymous case (the approved Servizi text, reused) under its own h2. */
  | { kind: 'case'; cases: Cases }
  /** The "Come lavoro" block of the Servizi page (intro and four steps), reused. */
  | { kind: 'how'; content: HowIWork };

export interface SearchPageContent {
  lang: Lang;
  meta: PageMeta;
  chrome: Chrome;
  structured: {
    jobTitle: string;
    /** Only when the page shows a territory sentence. */
    areaServed?: { type: 'AdministrativeArea' | 'Country'; name: string }[];
  };
  /** The h1 and the answer-first lead. */
  intro: PageIntro;
  sections: SearchSection[];
  request: RequestSection;
}
