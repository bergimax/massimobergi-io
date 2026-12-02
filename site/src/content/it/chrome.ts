import type { Chrome } from '../types';

// Header, skip link and footer texts shared by every Italian page.
export const chrome: Chrome = {
  skipLink: 'Vai al contenuto',
  // provisional (D-040): the old label "Sezioni della pagina" is no longer true, the menu now lists pages.
  navLabel: 'Menu principale',
  // provisional (D-040): side menu texts
  menuButtonLabel: 'Menu',
  menuCloseLabel: 'Chiudi il menu',
  brandLabel: 'Massimo Bergi, inizio pagina',
  brandHomeLabel: 'Massimo Bergi, torna alla home',
  nav: [
    { id: 'servizi', label: 'Servizi', page: '/servizi/' },
    { id: 'formazione', label: 'Formazione', page: '/formazione/' },
    { id: 'chi-sono', label: 'Chi sono', page: '/chi-sono/' },
    { id: 'contatti', label: 'Contatti', page: '/contatti/' },
  ],
  footerLabel: 'Contatti, profili e privacy',
  footerLocation: 'Lumezzane (BS)',
  privacyLink: { label: 'Privacy', href: '/privacy/' },
  vatLabel: 'Partita IVA',
  languageSwitcherLabel: 'Lingua',
  ogImageAlt: 'Massimo Bergi — Consulente IT e AI a Brescia',
};
