// The three page pairs of the site, in one place (D-011, D-012). Italian at the root, English
// under /en/; trailing slash, lowercase, no file extensions. Used by the sitemap endpoint
// (src/pages/sitemap.xml.ts). The page files keep their own `alternates`/`xDefaultPath`; the
// check `npm run check:seo` compares this list, via the built sitemap, with every page head.
export interface PagePair {
  id: 'home' | 'training' | 'privacy';
  it: string;
  en: string;
  /** Sitemap priority, written as is (Google ignores it; Bing may use it). */
  priority: string;
}

export const pagePairs: PagePair[] = [
  { id: 'home', it: '/', en: '/en/', priority: '1.0' },
  { id: 'training', it: '/formazione/', en: '/en/training/', priority: '0.8' },
  { id: 'privacy', it: '/privacy/', en: '/en/privacy/', priority: '0.3' },
];
