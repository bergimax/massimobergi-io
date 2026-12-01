// Full-site hreflang reciprocity check on the built pages (task 010; Node port of the reviewed script of tasks 008 and 011,
// plus two exact-structure checks, see "D-012" below). Node built-ins only; no dependency; read-only.
// Run after `npm run build`:  npm run check:hreflang   (or: node scripts/check-hreflang.mjs [site-root] [--dist <dir>])
// Checks, per built page: canonical = origin + path; alternates are absolute https URLs on the origin with a trailing slash,
// no language twice, a self-referencing one, x-default present and pointing to a built Italian page; every alternate target is
// built and lists the page back; both pages of a pair carry the same alternate set; no page without an `en` alternate (the
// allow-list is empty); exactly one language switcher with one link equal to the other-language alternate and the current
// language marked; the footer Privacy link goes to the Privacy page of the same language.
// D-012/D-047 additions: the built pages are exactly the sixteen pages and the eight pairs below; every page carries exactly the
// alternates it, en and x-default, with x-default = the Italian URL of its pair (lines ending "(D-012)").
// Exit 0 when everything passes; exit 1 on any ERROR line and when the script cannot run (no dist/, no <html lang> or <footer>).
import { distFromArgs, run, cannotRun, readPages, pyStr, pyList, pyTuple, pySorted, pyCompare } from './lib/dist.mjs';

const ORIGIN = 'https://massimobergi.io';
const ALLOW_UNPAIRED = {}; // empty on purpose: every page must have an `en` alternate
const PRIV = { it: '/privacy/', en: '/en/privacy/' };
// Independent reference (D-012, D-047), written out here and not read from the site: the sixteen pages, as Italian/English pairs.
const EXPECTED_PAIRS = [
  ['/', '/en/'],
  ['/servizi/', '/en/services/'],
  ['/servizi/ai-aziendale-on-premise-o-cloud/', '/en/services/on-premise-or-cloud-ai/'],
  ['/servizi/sviluppo-software-su-misura/', '/en/services/custom-software-development/'],
  ['/formazione/', '/en/training/'],
  ['/chi-sono/', '/en/about/'],
  ['/contatti/', '/en/contact/'],
  ['/privacy/', '/en/privacy/'],
];
const EXPECTED_PAGES = EXPECTED_PAIRS.flat();

run('check:hreflang', () => {
  const dist = distFromArgs();
  const pages = new Map(); // url path -> { canonical, alts: [[lang, href]], html, map: Map, file, lang, footer }
  for (const { path, file, html } of readPages(dist)) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
    const alts = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    const lang = html.match(/<html lang="([^"]+)"/)?.[1];
    if (lang === undefined) cannotRun(`${file}: no <html lang="..."> attribute`);
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
    if (footer === undefined) cannotRun(`${file}: no <footer> element`);
    pages.set(path, { canonical, alts, html, file, lang, footer, map: null });
  }
  const sortedPages = [...pages.entries()].sort((a, b) => pyCompare(a[0], b[0]));
  const errors = [];
  const E = (m) => errors.push(m);
  const stripOrigin = (h) => h.replaceAll(ORIGIN, '');
  const canon = (d) => d.canonical ?? 'None';

  for (const [p, d] of sortedPages) {
    const amap = new Map();
    for (const [lang, href] of d.alts) {
      if (amap.has(lang)) E(`${p}: duplicate hreflang ${lang}`);
      amap.set(lang, href);
      if (!href.startsWith(`${ORIGIN}/`)) E(`${p}: relative or foreign alternate ${href}`);
      else if (!href.endsWith('/')) E(`${p}: alternate without trailing slash ${href}`);
    }
    d.map = amap;
    if (d.canonical !== ORIGIN + p) E(`${p}: canonical ${canon(d)} != ${ORIGIN + p}`);
    const langSelf = [...amap].filter(([l, h]) => h === d.canonical && l !== 'x-default').map(([l]) => l);
    if (!langSelf.length) E(`${p}: no self-referencing alternate`);
    if (!amap.has('x-default')) E(`${p}: no x-default`);
    else {
      const xd = amap.get('x-default');
      if (!(xd.startsWith(ORIGIN) && pages.has(xd.slice(ORIGIN.length)))) E(`${p}: x-default points to no built page`);
    }
    for (const [lang, href] of amap) {
      if (lang === 'x-default') continue;
      const tp = href.startsWith(ORIGIN) ? href.slice(ORIGIN.length) : href;
      if (!pages.has(tp)) { E(`${p}: alternate ${lang} -> ${href} has no built page`); continue; }
      const back = pages.get(tp);
      // (the original crashes here when langSelf is empty; that case is already an error above)
      if (langSelf.length && !back.alts.some(([l, h]) => h === d.canonical && l === langSelf[0]) && lang !== langSelf[0]) {
        E(`${p}: target ${tp} does not list ${p} back with language ${langSelf[0]}`);
      }
    }
  }

  // Pair-level checks
  const done = new Set();
  const status = new Map();
  for (const [p, d] of sortedPages) {
    const xd = d.map.get('x-default');
    if (xd && pages.has(stripOrigin(xd))) {
      const xp = stripOrigin(xd);
      if (pages.get(xp).map.get('it') !== xd) E(`${p}: x-default ${xd} is not an Italian page`);
    }
    if (!d.map.has('en')) {
      if (Object.hasOwn(ALLOW_UNPAIRED, p)) status.set(p, ALLOW_UNPAIRED[p]);
      else E(`${p}: no en alternate and not allow-listed`);
      continue;
    }
    const group = new Set([p, ...[...d.map.values()].map(stripOrigin)]);
    const sorted = pySorted(group);
    const key = sorted.join('\u0000');
    if (done.has(key)) continue;
    done.add(key);
    const ref = new Set();
    for (const q of group) {
      if (pages.has(q)) ref.add(pySorted([...pages.get(q).map].map(([l, h]) => `${l}\u0000${h}`)).join('\u0001'));
    }
    if (ref.size !== 1) E(`pair ${pyList(sorted.map(pyStr))}: different alternate sets`);
    else status.set(sorted.join(' <-> '), 'OK');
  }

  // (a) switcher and (b) footer Privacy link, per page
  for (const [p, d] of sortedPages) {
    const t = d.html;
    const plang = d.lang;
    const other = [...d.map].filter(([l, h]) => l !== 'x-default' && l !== plang && h !== d.canonical).map(([l, h]) => [l, h.slice(ORIGIN.length)]);
    const otherRepr = pyList(other.map(([l, h]) => pyTuple([pyStr(l), pyStr(h)])));
    const sw = [...t.matchAll(/<nav class="lang-switch"[^>]*>([\s\S]*?)<\/nav>/g)].map((m) => m[1]);
    if (sw.length !== 1) E(`${p}: ${sw.length} language switchers`);
    else {
      const links = [...sw[0].matchAll(/<a ([^>]*)>/g)].map((m) => m[1]);
      if (links.length !== 1) E(`${p}: switcher has ${links.length} links`);
      else {
        const hr = links[0].match(/href="([^"]+)"/);
        const hl = links[0].match(/hreflang="([^"]+)"/);
        if (other.length !== 1) E(`${p}: cannot find the other-language alternate`);
        else if (!hr || hr[1] !== other[0][1] || !hl || hl[1] !== other[0][0]) E(`${p}: switcher link ${links[0]} disagrees with alternate ${otherRepr}`);
      }
      const cur = [...sw[0].matchAll(/<span aria-current="true" lang="([^"]+)"/g)].map((m) => m[1]);
      if (cur.length !== 1 || cur[0] !== plang) E(`${p}: current-language item wrong ${pyList(cur.map(pyStr))}`);
    }
    if (!Object.hasOwn(PRIV, plang)) { E(`${p}: <html lang="${plang}"> is neither it nor en`); continue; }
    const fl = [...d.footer.matchAll(/<a href="(\/(?:en\/)?privacy\/)">/g)].map((m) => m[1]);
    if (fl.length !== 1 || fl[0] !== PRIV[plang]) E(`${p}: footer privacy link ${pyList(fl.map(pyStr))} != ${PRIV[plang]}`);
    else if (!pages.has(PRIV[plang])) E(`${p}: footer privacy link points to nothing`);
    else if (pages.get(PRIV[plang]).lang !== plang) E(`${p}: footer link crosses language`);
  }

  // D-012/D-047 additions: exactly the sixteen pages and the eight pairs, exactly the alternates it, en, x-default.
  const tag = (m) => E(`${m} (D-012/D-047)`);
  const built = pySorted(pages.keys());
  if (built.join(' ') !== pySorted(EXPECTED_PAGES).join(' ')) tag(`built pages ${pyList(built.map(pyStr))} differ from the sixteen expected ${pyList(pySorted(EXPECTED_PAGES).map(pyStr))}`);
  const okPairs = pySorted([...status].filter(([, v]) => v === 'OK').map(([k]) => k));
  const wantPairs = pySorted(EXPECTED_PAIRS.map((pair) => pySorted(pair).join(' <-> ')));
  if (okPairs.join('|') !== wantPairs.join('|')) tag(`pairs ${pyList(okPairs.map(pyStr))} differ from the eight expected ${pyList(wantPairs.map(pyStr))}`);
  for (const [it, en] of EXPECTED_PAIRS) {
    for (const p of [it, en]) {
      if (!pages.has(p)) continue; // already reported as a missing page
      const want = new Map([['it', ORIGIN + it], ['en', ORIGIN + en], ['x-default', ORIGIN + it]]);
      const got = pages.get(p).alts.map(([l]) => l);
      if (pySorted(got).join(' ') !== pySorted([...want.keys()]).join(' ')) tag(`${p}: alternates ${pyList(got.map(pyStr))}, expected exactly it, en, x-default`);
      for (const [l, href] of want) {
        const have = pages.get(p).map.get(l);
        if (have !== undefined && have !== href) tag(`${p}: alternate ${l} is ${have}, expected ${href}${l === 'x-default' ? ' (the Italian URL of the pair)' : ''}`);
      }
    }
  }

  console.log('switcher + footer checks done for', pages.size, 'pages');
  for (const [k, v] of status) console.log(`  ${k}: ${v}`);
  for (const e of errors) console.log('ERROR', e);
  const paired = [...status].filter(([, v]) => v === 'OK').map(([k]) => k);
  const pending = [...status].filter(([, v]) => v !== 'OK').map(([k]) => k);
  console.log(`pairs OK: ${paired.length}; pending: ${pyList(pending.map(pyStr))}; errors: ${errors.length}`);
  if (errors.length) process.exitCode = 1;
  else console.log(pending.length ? 'result: passed for the paired pages; INCOMPLETE for the whole site while pages are pending' : 'result: all pages paired');
});
