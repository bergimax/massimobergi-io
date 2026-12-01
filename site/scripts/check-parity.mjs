// Structure parity and digit multiset of the eight Italian/English page pairs, on the text of <main> (task 010; Node port of
// the reviewed scripts of tasks 008 and 011). Node built-ins only; no dependency; read-only.
// Run after `npm run build`:  npm run check:parity   (or: node scripts/check-parity.mjs [site-root] [--dist <dir>])
// Per pair: counts of h1 h2 h3 section ol ul li p a dl dt dd time; the element-and-class skeleton; the heading levels; the
// multiset of digit runs of the visible text; the number of mailto links. Privacy pair only: the list of mailto hrefs, the
// Garante link exactly once per page, the counts inside every policy-section (and the number of sections), the <time datetime>.
// Prints one line per pair and "TOTAL differences: N". Exit 0 if N is 0; exit 1 otherwise and when the script cannot run.
import { distFromArgs, run, readText, mainOf, visibleText, printNotes, pyStr, pyList, pyTuple, pyCompare } from './lib/dist.mjs';
import { join } from 'node:path';

const PAIRS = [
  ['index.html', 'en/index.html'],
  ['servizi/index.html', 'en/services/index.html'],
  ['servizi/ai-aziendale-on-premise-o-cloud/index.html', 'en/services/on-premise-or-cloud-ai/index.html'],
  ['servizi/sviluppo-software-su-misura/index.html', 'en/services/custom-software-development/index.html'],
  ['formazione/index.html', 'en/training/index.html'],
  ['chi-sono/index.html', 'en/about/index.html'],
  ['contatti/index.html', 'en/contact/index.html'],
  ['privacy/index.html', 'en/privacy/index.html'],
];
// The Privacy extras are keyed by the pair itself, never by its position in the list.
const PRIVACY_PAIR = 'privacy/index.html';
const TAGS = ['h1', 'h2', 'h3', 'section', 'ol', 'ul', 'li', 'p', 'a', 'dl', 'dt', 'dd', 'time'];
const SECTION_TAGS = ['p', 'ul', 'li', 'h3', 'a', 'time'];
const GARANTE = /<a href="https:\/\/www.garanteprivacy.it" rel="noopener">/g;

const countTag = (html, tag) => (html.match(new RegExp(`<${tag}[ >]`, 'g')) ?? []).length;
// [element name, class] for every start tag, in document order (class '' when the tag has none).
const skeleton = (html) => [...html.matchAll(/<([a-z0-9]+)(?:[^>]*?class="([^"]*)")?[^>]*>/g)].map((m) => `${m[1]}\u0000${m[2] ?? ''}`);
const levels = (html) => [...html.matchAll(/<h([1-3])/g)].map((m) => m[1]);
const counter = (items) => { const c = new Map(); for (const i of items) c.set(i, (c.get(i) ?? 0) + 1); return c; };
const minus = (a, b) => [...a].filter(([k, n]) => n > (b.get(k) ?? 0)).map(([k, n]) => [k, n - (b.get(k) ?? 0)]).sort((x, y) => pyCompare(x[0], y[0]));
const pyPairs = (list) => pyList(list.map(([k, n]) => pyTuple([pyStr(k), String(n)])));
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

run('check:parity', () => {
  const dist = distFromArgs();
  const notes = new Set();
  const load = (f) => {
    const path = join(dist, f);
    return mainOf(readText(path), path);
  };
  let total = 0;
  const mains = PAIRS.map(([A, B]) => [load(A), load(B)]); // read all sixteen pages first: a page that cannot be read stops the script before any output
  PAIRS.forEach(([A, B], idx) => {
    const [a, b] = mains[idx];
    let bad = 0;
    for (const tag of TAGS) {
      const x = countTag(a, tag), y = countTag(b, tag);
      if (x !== y) { bad++; console.log('   tag count DIFF', tag, x, y); }
    }
    if (!same(skeleton(a), skeleton(b))) { bad++; console.log('   element/class skeleton DIFF'); }
    if (!same(levels(a), levels(b))) { bad++; console.log('   heading levels DIFF'); }
    const da = counter(visibleText(a, notes).replace(/^ +| +$/g, '').match(/\p{Nd}+/gu) ?? []);
    const db = counter(visibleText(b, notes).replace(/^ +| +$/g, '').match(/\p{Nd}+/gu) ?? []);
    const dEq = da.size === db.size && [...da].every(([k, n]) => db.get(k) === n);
    if (!dEq) { bad++; console.log('   digit multiset DIFF', pyPairs(minus(da, db)), pyPairs(minus(db, da))); }
    const ma = a.match(/href="mailto:[^"]+/g) ?? [], mb = b.match(/href="mailto:[^"]+/g) ?? [];
    if (ma.length !== mb.length) { bad++; console.log('   mailto count DIFF'); }
    const digits = `{${[...da].sort((x, y) => pyCompare(x[0], y[0])).map(([k, n]) => `${pyStr(k)}: ${n}`).join(', ')}}`;

    if (A === PRIVACY_PAIR) {
      // Extra checks of the Privacy pair (task 008).
      const mla = [...a.matchAll(/href="(mailto:[^"]+)"/g)].map((m) => m[1]);
      const mlb = [...b.matchAll(/href="(mailto:[^"]+)"/g)].map((m) => m[1]);
      if (!same(mla, mlb)) { bad++; console.log('   mailto list DIFF', pyList(mla.map(pyStr)), pyList(mlb.map(pyStr))); }
      const ga = (a.match(GARANTE) ?? []).length, gb = (b.match(GARANTE) ?? []).length;
      if (ga !== 1 || gb !== 1) { bad++; console.log('   garante link DIFF', ga, gb, '(expected 1 and 1)'); }
      const sa = a.match(/<section class="policy-section"[\s\S]*?<\/section>/g) ?? [];
      const sb = b.match(/<section class="policy-section"[\s\S]*?<\/section>/g) ?? [];
      if (sa.length !== sb.length) { bad++; console.log('   policy-section count DIFF', sa.length, sb.length); }
      for (let i = 0; i < Math.min(sa.length, sb.length); i++) {
        const ca = SECTION_TAGS.map((t) => countTag(sa[i], t)), cb = SECTION_TAGS.map((t) => countTag(sb[i], t));
        if (!same(ca, cb)) { bad++; console.log(`  s${i + 1} p/ul/li/h3/a/time`, `[${ca.join(', ')}]`, `[${cb.join(', ')}]`, '<-- DIFF'); }
      }
      const ta = [...a.matchAll(/<time datetime="([^"]+)">([^<]*)<\/time>/g)].map((m) => m[1]);
      const tb = [...b.matchAll(/<time datetime="([^"]+)">([^<]*)<\/time>/g)].map((m) => m[1]);
      if (!ta.length || !tb.length) { bad++; console.log('   time datetime DIFF', pyList(ta.map(pyStr)), pyList(tb.map(pyStr))); }
      else if (ta[0] !== tb[0]) { bad++; console.log('   time datetime DIFF', ta[0], tb[0]); }
    }
    console.log(`${A} vs ${B}: ${bad ? `DIFFERENCES ${bad}` : 'OK'}  (digits ${digits})`);
    total += bad;
  });
  printNotes(notes);
  console.log('TOTAL differences:', total);
  if (total) process.exitCode = 1;
});
