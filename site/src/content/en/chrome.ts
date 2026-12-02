import type { Chrome } from '../types';

// Header, skip link and footer texts shared by every English page.
// "Training" goes to the English Training page (task 007), as "Formazione" does in Italian.
// The footer links to the English Privacy page (task 008).
export const chrome: Chrome = {
  skipLink: 'Skip to content',
  // provisional (D-040): the old label "Page sections" is no longer true, the menu now lists pages.
  navLabel: 'Main menu',
  // provisional (D-040): side menu texts
  menuButtonLabel: 'Menu',
  menuCloseLabel: 'Close the menu',
  brandLabel: 'Massimo Bergi, top of page',
  brandHomeLabel: 'Massimo Bergi, back to home',
  nav: [
    { id: 'services', label: 'Services', page: '/en/services/' },
    { id: 'training', label: 'Training', page: '/en/training/' },
    { id: 'about', label: 'About', page: '/en/about/' },
    { id: 'contact', label: 'Contact', page: '/en/contact/' },
  ],
  footerLabel: 'Contacts, profiles and privacy',
  privacyLink: { label: 'Privacy', href: '/en/privacy/' },
  footerLocation: 'Lumezzane (BS), Italy',
  vatLabel: 'VAT no.',
  languageSwitcherLabel: 'Language',
  ogImageAlt: 'Massimo Bergi — IT and AI Consultant in Brescia, Italy',
};
