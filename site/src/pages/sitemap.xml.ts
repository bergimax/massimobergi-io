import type { APIRoute } from 'astro';
import { site } from '../content/site';
import { pagePairs } from '../content/pages';
import type { PolicySection } from '../content/types';
import { privacy as privacyIt } from '../content/it/privacy';
import { privacy as privacyEn } from '../content/en/privacy';

// Static sitemap (written to dist/sitemap.xml at build time): one <url> per page, with the
// it / en / x-default alternates on both members of each pair (x-default = the Italian URL, D-012).
// <lastmod> only where a content date is recorded: the Privacy pair, from `updated.date` of
// both content files (the date shown in the policy). Never the build time. No <changefreq>.

const abs = (path: string) => new URL(path, site.origin).href;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function updatedDate(sections: PolicySection[]): string | undefined {
  return sections.find((s) => s.updated)?.updated?.date;
}

function privacyLastmod(): string {
  const it = updatedDate(privacyIt.sections);
  const en = updatedDate(privacyEn.sections);
  if (!it || !en || it !== en) {
    // One-line message; the build stops and no dist/sitemap.xml is written.
    throw new Error(`sitemap lastmod: the privacy pages must carry the same "last updated" date (it: ${it ?? 'none'}, en: ${en ?? 'none'})`);
  }
  return it;
}

export const GET: APIRoute = () => {
  const lastmod: Record<string, string | undefined> = { privacy: privacyLastmod() };
  const entries: string[] = [];
  for (const pair of pagePairs) {
    const links = [
      `    <xhtml:link rel="alternate" hreflang="it" href="${esc(abs(pair.it))}"/>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${esc(abs(pair.en))}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(abs(pair.it))}"/>`,
    ].join('\n');
    for (const path of [pair.it, pair.en]) {
      const date = lastmod[pair.id];
      entries.push(
        [
          '  <url>',
          `    <loc>${esc(abs(path))}</loc>`,
          ...(date ? [`    <lastmod>${esc(date)}</lastmod>`] : []),
          `    <priority>${pair.priority}</priority>`,
          links,
          '  </url>',
        ].join('\n'),
      );
    }
  }
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
