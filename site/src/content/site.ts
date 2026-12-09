import { parseVat } from '../../vat.mjs';

// Language-independent public values (from the facts extract, Confermato + Pubblico = si).
export const site = {
  name: 'Massimo Bergi',
  domain: 'massimobergi.io',
  origin: 'https://massimobergi.io',
  email: 'info@massimobergi.io',
  // Public phone and PEC, published on the maintainer's explicit instruction (task 063, D-054).
  phone: '+39\u00A0352\u00A0256\u00A03039',
  phoneHref: 'tel:+393522563039',
  pec: 'massimo.bergi@spidmail.it',
  linkedin: 'https://www.linkedin.com/in/massimobergi/',
  github: 'https://github.com/bergimax',
  // Google Business Profile (task 062; the maintainer's share link, used as given on his instruction, 2026-12-06).
  googleProfile: 'https://share.google/kwo9dVdmBYMW78Dnu',
  // Open Graph card shared by both languages (a text card, generated once; public/og-image.png).
  ogImage: { path: '/og-image.png', width: 1200, height: 630, type: 'image/png' },
} as const;

// Language names, each written in its own language (shown by the language switcher) and
// the Open Graph locale of each language. Defined once; no component holds them.
export const languages = {
  it: { name: 'Italiano', ogLocale: 'it_IT' },
  en: { name: 'English', ogLocale: 'en_GB' },
} as const;

// Partita IVA: never stored in the repository. It is read at build time from the
// environment variable PUBLIC_VAT_NUMBER (11 digits). Unset or empty: no VAT line is shown.
// Any other value stops the build (the same check also runs in astro.config.mjs).
export const vatNumber: string | undefined = parseVat(import.meta.env.PUBLIC_VAT_NUMBER);
