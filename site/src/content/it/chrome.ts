import type { Chrome } from '../types';

// Header, skip link and footer texts shared by every Italian page.
export const chrome: Chrome = {
  skipLink: 'Vai al contenuto',
  navLabel: 'Sezioni della pagina',
  brandLabel: 'Massimo Bergi, inizio pagina',
  brandHomeLabel: 'Massimo Bergi, torna alla home',
  nav: [
    { id: 'servizi', label: 'Servizi' },
    { id: 'formazione', label: 'Formazione', page: '/formazione/' },
    { id: 'come-lavoro', label: 'Come lavoro' },
    { id: 'casi', label: 'Casi' },
    { id: 'chi-sono', label: 'Chi sono' },
    { id: 'contatti', label: 'Contatti' },
  ],
  footerLabel: 'Contatti, profili e privacy',
  footerLocation: 'Lumezzane (BS)',
  privacyLink: { label: 'Privacy', href: '/privacy/' },
  vatLabel: 'Partita IVA',
  languageSwitcherLabel: 'Lingua',
  ogImageAlt: 'Massimo Bergi — Consulente IT e AI a Brescia',
};
