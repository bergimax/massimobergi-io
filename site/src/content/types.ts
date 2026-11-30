// Shape shared by every language. An English file (src/content/en/home.ts) must
// satisfy the same `HomeContent` type, so no component needs to change.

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
  /** Section id on the Home (anchor target) and stable key. */
  id: string;
  label: string;
  /** Path of a separate page (e.g. "/formazione/"). When set it replaces the anchor. */
  page?: string;
}

/** Header, skip link and footer texts, shared by every page of a language. */
export interface Chrome {
  skipLink: string;
  navLabel: string;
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
  valueSentence: string;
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
}

export interface Services extends SectionHeading {
  items: ServiceItem[];
}

export interface Programme {
  name: string;
  audience: string;
  description: string;
  durationLabel: string;
  duration: string;
  prerequisite: string;
}

export interface Training extends SectionHeading {
  programmes: Programme[];
  delivery: string;
  /** Link to the full Formazione page (the only button of the preview). */
  pageLink: Link;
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
  certifications: string[];
  languagesLabel: string;
  languages: string;
  profileLink: Link;
  portraitAlt?: string;
}

export interface Contact extends SectionHeading {
  emailLabel: string;
  replyTime: string;
  freeCall: string;
  areaLabel: string;
  area: string;
  profilesLabel: string;
  /** Optional link to the privacy policy, shown with the contact details. */
  privacyLink?: Link;
}

export interface HomeContent {
  lang: Lang;
  meta: Meta;
  chrome: Chrome;
  hero: Hero;
  services: Services;
  training: Training;
  howIWork: HowIWork;
  cases: Cases;
  about: About;
  contact: Contact;
  /** Values reused by the JSON-LD graph; all of them are also visible on the page. */
  structured: {
    jobTitle: string;
    brandName: string;
    alumniOf: string;
    knowsLanguage: string[];
    /** Services of the offer catalog; `path` (site-relative, trailing slash) is set on the item that has its own page. */
    serviceTypes: Array<{ name: string; path?: string }>;
    /** Name of the service catalog in the JSON-LD; defaults to the Services section title. */
    catalogName?: string;
    areaServed: { type: 'AdministrativeArea' | 'Country'; name: string }[];
    locality: string;
    region: string;
  };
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
  emailLead: string;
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
