// The six page pairs of the site, in one place (D-012, D-046, D-047). Italian at the root, English
// under /en/; trailing slash, lowercase, no file extensions. Used by the sitemap endpoint
// (src/pages/sitemap.xml.ts). The page files keep their own `alternates`/`xDefaultPath`; the
// check `npm run check:seo` compares this list, via the built sitemap, with every page head.
export interface PagePair {
  id: 'home' | 'services' | 'training' | 'about' | 'contact' | 'privacy';
  it: string;
  en: string;
  /** Sitemap priority, written as is (Google ignores it; Bing may use it). Provisional values (task 022, D-040). */
  priority: string;
}

export const pagePairs: PagePair[] = [
  { id: 'home', it: '/', en: '/en/', priority: '1.0' },
  { id: 'services', it: '/servizi/', en: '/en/services/', priority: '0.9' },
  { id: 'training', it: '/formazione/', en: '/en/training/', priority: '0.8' },
  { id: 'about', it: '/chi-sono/', en: '/en/about/', priority: '0.6' },
  { id: 'contact', it: '/contatti/', en: '/en/contact/', priority: '0.6' },
  { id: 'privacy', it: '/privacy/', en: '/en/privacy/', priority: '0.3' },
];
