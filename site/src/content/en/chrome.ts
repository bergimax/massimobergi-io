import type { Chrome } from '../types';

// Header, skip link and footer texts shared by every English page.
// "Training" goes to the English Training page (task 007), as "Formazione" does in Italian.
// The footer links to the English Privacy page (task 008).
export const chrome: Chrome = {
  skipLink: 'Skip to content',
  navLabel: 'Page sections',
  brandLabel: 'Massimo Bergi, top of page',
  brandHomeLabel: 'Massimo Bergi, back to home',
  nav: [
    { id: 'services', label: 'Services' },
    { id: 'training', label: 'Training', page: '/en/training/' },
    { id: 'how-i-work', label: 'How I work' },
    { id: 'cases', label: 'Projects' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ],
  footerLabel: 'Contacts, profiles and privacy',
  privacyLink: { label: 'Privacy', href: '/en/privacy/' },
  footerLocation: 'Lumezzane (BS), Italy',
  vatLabel: 'VAT no.',
  languageSwitcherLabel: 'Language',
  ogImageAlt: 'Massimo Bergi — IT and AI Consultant in Brescia, Italy',
};
