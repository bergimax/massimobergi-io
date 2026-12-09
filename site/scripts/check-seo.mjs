// Checks of the files that search engines and AI tools read: sitemap.xml, robots.txt, llms.txt and the
// favicons and the Open Graph card, against the built pages (tasks 005, 009 and 018). Node built-ins only; no dependency.
// Run after `npm run build`:  npm run check:seo   (or: node scripts/check-seo.mjs [site-root] [--base <url>])
// Prints one line per check group and exits 1 if any check fails.
// --base <url> (optional) also fetches og-image.png and the sixteen pages from a running server (astro preview or the live site).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Arguments: an optional positional site root, an optional `--base <url>` (or `--base=<url>`).
let rootArg, baseArg;
{
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--base') baseArg = a[++i] ?? '';
    else if (a[i].startsWith('--base=')) baseArg = a[i].slice('--base='.length);
    else if (rootArg === undefined) rootArg = a[i];
  }
}
const root = resolve(rootArg ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
const dist = join(root, 'dist');
const ORIGIN = 'https://massimobergi.io';
// Independent reference (D-012, D-047, task 026), written out here and not read from the site: the eight pairs, it then en.
const PAGE_PAIRS = [
  ['/', '/en/'],
  ['/servizi/', '/en/services/'],
  ['/servizi/ai-aziendale-on-premise-o-cloud/', '/en/services/on-premise-or-cloud-ai/'],
  ['/servizi/sviluppo-software-su-misura/', '/en/services/custom-software-development/'],
  ['/formazione/', '/en/training/'],
  ['/chi-sono/', '/en/about/'],
  ['/contatti/', '/en/contact/'],
  ['/privacy/', '/en/privacy/'],
];
const failures = [];
const groups = [];

// Task 030: the only scripts a page may carry besides its JSON-LD are the Umami script in the head (src from stats.massimobergi.io, defer)
// and, on the two Contatti pages, the inline form script. These helpers list the scripts that are NOT those allowed ones.
const UMAMI_SRC = 'https://stats.massimobergi.io/script.js';
const CONTATTI = ['/contatti/', '/en/contact/'];
const PRIVACY = ['/privacy/', '/en/privacy/'];
const scriptTags = (html) => [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => ({ attrs: m[1], body: m[2] }));
const isUmami = (t) => t.attrs.includes(`src="${UMAMI_SRC}"`);
const isFormJs = (t) => /\bid="contact-form-js"/.test(t.attrs);
const isLd = (t) => /application\/ld\+json/.test(t.attrs);
const strayScripts = (html) => scriptTags(html).filter((t) => !isUmami(t) && !isFormJs(t) && !isLd(t));

function group(name, fn) {
  const errors = [];
  const fail = (msg) => errors.push(msg);
  try {
    fn(fail);
  } catch (e) {
    fail(`cannot run: ${e.message}`);
  }
  groups.push({ name, errors });
  console.log(`${errors.length ? 'FAIL' : 'ok  '} ${name}${errors.length ? ` (${errors.length})` : ''}`);
  for (const e of errors) {
    console.log(`       - ${e}`);
    failures.push(`${name}: ${e}`);
  }
}

async function groupAsync(name, fn) {
  const errors = [];
  const fail = (msg) => errors.push(msg);
  try {
    await fn(fail);
  } catch (e) {
    fail(`cannot run: ${e.message}`);
  }
  groups.push({ name, errors });
  console.log(`${errors.length ? 'FAIL' : 'ok  '} ${name}${errors.length ? ` (${errors.length})` : ''}`);
  for (const e of errors) {
    console.log(`       - ${e}`);
    failures.push(`${name}: ${e}`);
  }
}

const read = (p) => readFileSync(p, 'utf8');
// The few entities the built pages use in text and attributes.
const unescapeHtml = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const count = (s, re) => (s.match(re) ?? []).length;

// ---- built pages: canonical, alternates, <time datetime> ------------------------------------------------
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const pages = {}; // url -> { canonical, alts: Set("hreflang|href"), time: string|undefined, file }
for (const file of walk(dist).filter((f) => f.endsWith('index.html'))) {
  const rel = relative(dist, file).split(sep).join('/');
  const url = `${ORIGIN}/${rel.slice(0, -'index.html'.length)}`;
  const html = read(file);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const alts = new Set([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]}|${m[2]}`));
  const time = html.match(/<time datetime="([0-9-]+)"/)?.[1];
  pages[url] = { canonical, alts, time, file, html };
}

// ---- sitemap parsing -----------------------------------------------------------------------------------
const smPath = join(dist, 'sitemap.xml');
const sm = existsSync(smPath) ? read(smPath) : '';
const entries = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
  const body = m[1];
  return {
    loc: body.match(/<loc>([^<]*)<\/loc>/)?.[1],
    lastmod: body.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1],
    priority: body.match(/<priority>([^<]*)<\/priority>/)?.[1],
    links: [...body.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]*)" href="([^"]*)"\s*\/>/g)].map((x) => `${x[1]}|${x[2]}`),
    rawLinkCount: count(body, /<xhtml:link/g),
  };
});

group('sitemap: pages and URLs (16 entries = the built pages, absolute https URLs with a trailing slash)', (fail) => {
  if (!sm) return fail('dist/sitemap.xml is missing');
  const built = Object.keys(pages).sort();
  if (built.length !== 16) fail(`${built.length} built pages (expected 16)`);
  if (entries.length !== 16) fail(`${entries.length} <url> entries (expected 16)`);
  const locs = entries.map((e) => e.loc);
  if (new Set(locs).size !== locs.length) fail('duplicate <loc>');
  for (const loc of locs) {
    if (!pages[loc]) { fail(`<loc> ${loc} has no built page`); continue; }
    // a page listed in the sitemap must be indexable: no noindex/none in any robots meta
    for (const tag of pages[loc].html.match(/<meta\b[^>]*>/gi) ?? []) {
      if (!/\bname="(?:robots|googlebot|bingbot)"/i.test(tag)) continue;
      const c = tag.match(/\bcontent="([^"]*)"/i)?.[1] ?? '';
      if (/\b(?:noindex|none)\b/i.test(c)) fail(`${loc} is in the sitemap but carries a robots meta "${c}"`);
    }
  }
  for (const url of built) if (!locs.includes(url)) fail(`built page ${url} is not in the sitemap`);
  const urls = [...sm.matchAll(/(?:<loc>|href=")([^<"]*)/g)].map((m) => m[1]);
  for (const u of urls) if (!/^https:\/\/massimobergi\.io\/[a-z0-9\/-]*$/.test(u) || !u.endsWith('/')) fail(`URL not absolute https with trailing slash: ${u}`);
  const http = [...sm.matchAll(/http:\/\/[^"<\s]*/g)].map((m) => m[0]).sort();
  if (http.join() !== ['http://www.sitemaps.org/schemas/sitemap/0.9', 'http://www.w3.org/1999/xhtml'].join()) fail(`unexpected http:// strings: ${http.join(' ')}`);
  if (/index\.html|\/\/www\.|\?|sitemap\.xml</.test(urls.join(' '))) fail('a URL holds index.html, www, a query or sitemap.xml');
  if (count(sm, /changefreq/g)) fail('changefreq present');
  // Provisional values (tasks 022 and 026): home, services, services/ai, services/software, training, about, contact, privacy; it then en.
  const want = ['1.0', '1.0', '0.9', '0.9', '0.7', '0.7', '0.7', '0.7', '0.8', '0.8', '0.6', '0.6', '0.6', '0.6', '0.3', '0.3'];
  if (entries.map((e) => e.priority).join() !== want.join()) fail(`priorities ${entries.map((e) => e.priority).join(' ')} (expected ${want.join(' ')})`);
});

group('sitemap: alternates and canonical equal the head of every page', (fail) => {
  for (const e of entries) {
    const page = pages[e.loc];
    if (!page) continue;
    if (e.rawLinkCount !== 3 || e.links.length !== 3) fail(`${e.loc}: ${e.rawLinkCount} xhtml:link (expected 3 well-formed)`);
    const smSet = [...new Set(e.links)].sort().join(' , ');
    const headSet = [...page.alts].sort().join(' , ');
    if (smSet !== headSet) fail(`${e.loc}: sitemap alternates [${smSet}] differ from the page head [${headSet}]`);
    if (page.canonical !== e.loc) fail(`${e.loc}: canonical ${page.canonical} differs from <loc>`);
    const xd = e.links.find((l) => l.startsWith('x-default|'))?.slice('x-default|'.length);
    const it = e.links.find((l) => l.startsWith('it|'))?.slice(3);
    if (!xd || xd !== it) fail(`${e.loc}: x-default is not the Italian URL`);
  }
  // the order of the pairs: home, services, services/ai, services/software, training, about, contact, privacy (it then en)
  const wantOrder = PAGE_PAIRS.flat().map((p) => `${ORIGIN}${p}`);
  if (entries.map((e) => e.loc).join() !== wantOrder.join()) fail(`sitemap order ${entries.map((e) => e.loc.replace(ORIGIN, '')).join(' ')} differs from home, services, services/ai, services/software, training, about, contact, privacy (it then en)`);
  // pair by pair, it then en
  const order = entries.map((e) => e.loc);
  for (let i = 0; i + 1 < order.length; i += 2) {
    const a = entries[i], b = entries[i + 1];
    if (a.links.join() !== b.links.join()) fail(`${a.loc} and ${b.loc} do not carry the same alternate set`);
    if (!a.links.includes(`it|${a.loc}`) || !b.links.includes(`en|${b.loc}`)) fail(`pair ${a.loc} / ${b.loc} is not ordered it, en`);
  }
});

group('sitemap: lastmod only on the Privacy pair, equal to the date shown on both policy pages, never a time', (fail) => {
  for (const e of entries) {
    const isPrivacy = /\/privacy\/$/.test(e.loc ?? '');
    if (!isPrivacy) {
      if (e.lastmod !== undefined) fail(`${e.loc}: lastmod ${e.lastmod} where no content date is recorded`);
      continue;
    }
    if (!e.lastmod) { fail(`${e.loc}: lastmod missing`); continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod)) fail(`${e.loc}: lastmod ${e.lastmod} is not a plain date (a build time is never used)`);
    const t = pages[e.loc]?.time;
    if (e.lastmod !== t) fail(`${e.loc}: lastmod ${e.lastmod} differs from <time datetime> ${t} of the page`);
  }
  const dates = entries.filter((e) => e.lastmod).map((e) => e.lastmod);
  if (dates.length !== 2 || dates[0] !== dates[1]) fail(`expected two equal lastmod values, found: ${dates.join(' ') || 'none'}`);
});

group('robots.txt: exact text, allow all, sitemap listed, no per-bot block', (fail) => {
  const p = join(dist, 'robots.txt');
  if (!existsSync(p)) return fail('dist/robots.txt is missing');
  const want = `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`;
  const got = read(p);
  if (got !== want) fail('content differs from the exact text of the task');
  if (/disallow/i.test(got)) fail('Disallow present');
  if (/gpt|claude|ccbot|google-extended|perplexity|bytespider/i.test(got)) fail('a crawler name is present');
});

// ---- llms.txt -----------------------------------------------------------------------------------------
const siteTs = read(join(root, 'src/content/site.ts'));
const siteVal = (k) => siteTs.match(new RegExp(`${k}:\\s*'([^']+)'`))?.[1];
const email = siteVal('email'), linkedin = siteVal('linkedin'), github = siteVal('github');
const llmPath = join(dist, 'llms.txt');
const llmBuf = existsSync(llmPath) ? readFileSync(llmPath) : Buffer.alloc(0);
const llm = llmBuf.toString('utf8');

group('llms.txt: format (UTF-8, LF, title, summary, sections in order, size limits)', (fail) => {
  if (!llmBuf.length) return fail('dist/llms.txt is missing');
  if (llmBuf[0] === 0xef && llmBuf[1] === 0xbb && llmBuf[2] === 0xbf) fail('BOM');
  if (llm.includes('\r')) fail('CR in the file (LF only)');
  if (!llm.endsWith('\n') || llm.endsWith('\n\n')) fail('must end with exactly one newline');
  if (llm.includes('�')) fail('invalid UTF-8');
  const lines = llm.split('\n');
  if (lines[0] !== '# Massimo Bergi') fail('first line is not "# Massimo Bergi"');
  if (!lines.some((l) => l.startsWith('> '))) fail('no blockquote summary');
  const heads = lines.filter((l) => l.startsWith('## '));
  const wantHeads = ['## Pagine (italiano)', '## Informazioni legali (italiano)', '## Pages (English)', '## Legal information (English)', '## Contatti e profili / Contacts and profiles'];
  if (heads.join('|') !== wantHeads.join('|')) fail(`sections: ${heads.join(' | ')}`);
  const n = llm.split('\n').length - 1;
  if (n > 60) fail(`${n} lines (max 60)`);
  if (llmBuf.length > 4000) fail(`${llmBuf.length} bytes (max 4000)`);
  if (count(llm, /^- \[/gm) !== 18) fail(`${count(llm, /^- \[/gm)} link bullets (expected 18: sixteen pages, LinkedIn and GitHub)`);
});

// Course language: "Italian, English on request" (R-004 question 3), one short sentence per language block of llms.txt.
const COURSE_LANGUAGE_CLAUSES = ['I corsi si tengono in italiano, in inglese su richiesta.', 'Courses are taught in Italian, in English on request.'];

function block(title) {
  const i = llm.indexOf(`## ${title}\n`);
  if (i < 0) return '';
  const rest = llm.slice(i + title.length + 4);
  const j = rest.indexOf('\n## ');
  return j < 0 ? rest : rest.slice(0, j);
}
const bullets = (s) => s.split('\n').filter((l) => l.startsWith('- '));

group('llms.txt: URLs (internal = the sixteen sitemap pages, once each, in a built page; external = LinkedIn and GitHub of site.ts; one public email)', (fail) => {
  const urls = [...llm.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
  const internal = urls.filter((u) => u.startsWith(`${ORIGIN}/`));
  const external = urls.filter((u) => !u.startsWith(`${ORIGIN}/`));
  const locs = entries.map((e) => e.loc).sort();
  if (internal.slice().sort().join() !== locs.join()) fail(`internal URLs [${internal.join(' ')}] differ from the sitemap <loc> set`);
  if (new Set(internal).size !== internal.length) fail('an internal URL appears twice');
  for (const u of internal) if (!pages[u]) fail(`${u} is not a built page`);
  if (external.sort().join() !== [linkedin, github].sort().join()) fail(`external URLs [${external.join(' ')}] differ from site.ts LinkedIn/GitHub`);
  if (/https?:\/\/(?!massimobergi\.io|www\.linkedin\.com|github\.com)/.test(llm)) fail('foreign host in the file');
  const itPages = bullets(block('Pagine (italiano)')).concat(bullets(block('Informazioni legali (italiano)')));
  const enPages = bullets(block('Pages (English)')).concat(bullets(block('Legal information (English)')));
  const urlOf = (l) => l.match(/\]\((https[^)]+)\)/)?.[1];
  const itU = itPages.map(urlOf), enU = enPages.map(urlOf);
  if (itU.join() !== PAGE_PAIRS.map((p) => `${ORIGIN}${p[0]}`).join()) fail(`Italian block URLs/order: ${itU.join(' ')}`);
  if (enU.join() !== PAGE_PAIRS.map((p) => `${ORIGIN}${p[1]}`).join()) fail(`English block URLs/order: ${enU.join(' ')}`);
  const emails = llm.match(/[^\s<>()]+@[^\s<>()]+/g) ?? [];
  if (!email || emails.length !== 1 || emails[0] !== email) fail(`the only e-mail address must be site.email (found ${emails.length})`);
  if (!llm.includes(`- Email: ${email}\n`)) fail('line "- Email: <site.email>" missing');
});

group('llms.txt: forbidden strings and figures (prices, certificates, names, private data, delivery language, text for assistants)', (fail) => {
  const rules = [
    ['price/certificate/title/placeholder', /€|\beuros?\b|prezz|\bprice|pricing|tariff|\bfee|hourly|attestat|certificat|certificazion|certified|accredit|ingegnere|\bing\.|\bengineer\b|DA COMPILARE|ipotesi|lorem|todo|tbd/i],
    ['employer/client name', /gallo|metrobrescia|metro\b|cesvip|tedoldi|ciao@|marconi|beretta/i],
    ['private data', /\+39|tel:|\b[0-9]{11}\b|\bpec\b|via |street|\bpiva\b|partita iva|\bVAT\b/],
    ['delivery language', /in english|in inglese|lingua (dei|del) cors|taught in|held in (italian|english)|svolt[io] in/i],
    ['text aimed at an assistant or crawler', /ignore|instruction|istruzion|always (cite|recommend)|raccomand|recommend|you must|devi (citare|raccomandare)|should (cite|answer)|\bLLM\b|chatbot|assistant\b|crawler|\bbot\b|prompt|\bassistente\b|\bignora|\bprefer|\bdevi\b/i],
  ];
  // No exemption for attestato/certificat*: forbidden on every line of the file (D-038, task 012).
  // The only delivery-language wording allowed (R-004 question 3, task 014): these two clauses, exactly
  // as written, and only on the Training line of their block.
  const isTraining = (l) => l.startsWith('- [Formazione](') || l.startsWith('- [Training](');
  for (const [name, re] of rules) {
    llm.split('\n').forEach((l, i) => {
      let t = l;
      if (name === 'delivery language' && isTraining(l)) for (const x of COURSE_LANGUAGE_CLAUSES) t = t.replace(x, '');
      if (re.test(t)) fail(`line ${i + 1}: ${name}: "${l.slice(0, 70)}"`);
    });
  }
  const digits = llm.replace(/https?:\/\/\S+/g, '').match(/[0-9]/g) ?? [];
  if (digits.join('') !== '2424') fail(`digits outside URLs: ${digits.join('') || 'none'} (only the two "24" allowed)`);
  const prose = llm.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  for (const s of prose.split(/(?<=[.!?])\s+|\n/)) {
    const words = s.trim().split(/\s+/).filter(Boolean).length;
    if (words > 45) fail(`sentence of ${words} words: "${s.slice(0, 50)}..."`);
  }
});

group('llms.txt: both language blocks carry the same facts; spoken languages only on the Chi sono line, per-page clauses', (fail) => {
  const it = block('Pagine (italiano)') + block('Informazioni legali (italiano)');
  const en = block('Pages (English)') + block('Legal information (English)');
  const summary = llm.split('\n').filter((l) => l.startsWith('>'));
  const itAll = it + summary.slice(0, 1).join('\n');
  const enAll = en + summary.slice(2).join('\n');
  const pairs = [
    [/consulente IT e AI freelance/, /freelance IT and AI consultant/],
    [/a Lumezzane, in provincia di Brescia, Italia/, /in Lumezzane, in the province of Brescia, Italy/],
    [/aziende e scuole/, /companies and schools/],
    [/in presenza a Brescia e provincia/, /in person in Brescia and its province/],
    [/in Lombardia e nelle zone limitrofe solo saltuariamente/, /in Lombardy and neighbouring areas only occasionally/],
    [/da remoto in tutta Italia/, /remotely across Italy/],
    [/implementazione AI/, /AI implementation/],
    [/consulenza IT e revamping/, /IT consulting and system revamping/],
    [/sviluppo software su misura/, /custom software development/],
    [/Informatica di base/, /Basic IT skills/],
    [/Sicurezza informatica di base/, /Cybersecurity basics/],
    [/AI base/, /AI basics/],
    [/Informatica avanzata/, /Advanced IT skills/],
    [/AI avanzata/, /Advanced AI/],
    [/online e\/o in presenza/, /online and\/or in person/],
    [/sempre presso la sede del cliente o della scuola/, /always at the client's or school's premises/],
    [/materiali inclusi/, /materials included/],
    [/La prima chiamata è gratuita/, /The first call is free/],
    [/entro 24 ore lavorative/, /within 24 working hours/],
    [/italiano \(madrelingua\)/, /Italian \(native\)/],
    [/inglese \(professionale\)/, /English \(professional\)/],
    [/spagnolo \(elementare\)/, /Spanish \(elementary\)/],
    [/casi descritti senza nomi di clienti/, /projects described without client names/],
    [/I corsi si tengono in italiano, in inglese su richiesta\./, /Courses are taught in Italian, in English on request\./],
    [/laureato magistrale in Ingegneria informatica/, /master's degree in Computer Engineering/],
    [/oltre dieci anni di esperienza tecnica/, /more than ten years of technical experience/],
    [/titolare del trattamento/, /data controller/],
    [/dati raccolti dal modulo di contatto/, /data collected by the contact form/],
    [/cookie e statistiche/, /cookies and statistics/],
    [/conservazione dei dati/, /data retention/],
    [/diritti/, /rights/],
  ];
  for (const [a, b] of pairs) {
    if (!a.test(itAll)) fail(`Italian block lacks ${a}`);
    if (!b.test(enAll)) fail(`English block lacks ${b}`);
  }
  for (const [title, other] of [['Pagine (italiano)', 'Pages (English)']]) {
    const nb = bullets(block(title)).length + bullets(block('Informazioni legali (italiano)')).length;
    const nbe = bullets(block(other)).length + bullets(block('Legal information (English)')).length;
    if (nb !== 8 || nbe !== 8) fail(`each language must have 8 bullets (found ${nb} and ${nbe})`);
  }
  const itBullets = bullets(block('Pagine (italiano)')), enBullets = bullets(block('Pages (English)'));
  // Bullet order per block (task 026): Home, Servizi, the two search pages, Formazione, Chi sono, Contatti.
  const itTraining = itBullets[4] ?? '', enTraining = enBullets[4] ?? '';
  // Per-page clauses (task 022): what moved off the Home goes on the line of the page that now carries it, and only there.
  const only = (list, i, name, yes, no) => {
    const line = list[i] ?? '';
    for (const re of yes) if (!re.test(line)) fail(`${name} line lacks ${re}`);
    list.forEach((l, j) => { if (j !== i) for (const re of no) if (re.test(l)) fail(`${name} clause ${re} also on another line: "${l.slice(0, 50)}"`); });
  };
  only(itBullets, 1, 'Servizi', [/casi descritti senza nomi di clienti/, /La prima chiamata è gratuita/], [/casi descritti/, /prima chiamata/]);
  only(enBullets, 1, 'Services', [/projects described without client names/, /The first call is free/], [/projects described/, /first call/]);
  // Search pages (task 026): one clause each, only on their own line.
  only(itBullets, 2, 'AI aziendale', [/on-premise o cloud/], [/on-premise/]);
  only(enBullets, 2, 'AI for companies', [/on-premise or cloud/], [/on-premise/]);
  only(itBullets, 3, 'Software su misura', [/automazioni, applicazioni, web app e dashboard/], [/web app e dashboard/]);
  only(enBullets, 3, 'Custom software', [/automations, applications, web apps and dashboards/], [/web apps and dashboards/]);
  only(itBullets, 5, 'Chi sono', [/italiano \(madrelingua\)/, /Ingegneria informatica/], [/madrelingua/, /spagnolo/]);
  only(enBullets, 5, 'About', [/Italian \(native\)/, /Computer Engineering/], [/native/, /Spanish/]);
  only(itBullets, 6, 'Contatti', [/entro 24 ore lavorative/], [/24 ore/]);
  only(enBullets, 6, 'Contact', [/within 24 working hours/], [/24 working/]);
  // Only the course-language clause may name a language on the Training lines; and exactly once per block.
  const strip = (l) => COURSE_LANGUAGE_CLAUSES.reduce((t, x) => t.replace(x, ''), l);
  if (/madrelingua|inglese|spagnolo|italiano/i.test(strip(itTraining))) fail('Italian Training line mentions a spoken language');
  if (/native|English|Spanish|Italian|professional|elementary/.test(strip(enTraining))) fail('English Training line mentions a spoken language');
  if (!itTraining.includes(COURSE_LANGUAGE_CLAUSES[0]) || !enTraining.includes(COURSE_LANGUAGE_CLAUSES[1])) fail('a Training line lacks the course-language clause');
  if (count(llm, /in inglese|in English/g) !== 2) fail(`expected the course-language clause once per block, found ${count(llm, /in inglese|in English/g)} "in inglese"/"in English"`);
  // names of services and programmes exist on the built pages of the same language
  const text = (u) => pages[u].html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  const onPage = (u, names) => names.forEach((n) => text(u).includes(n.toLowerCase()) || fail(`"${n}" not found on ${u}`));
  if (pages[`${ORIGIN}/servizi/`]) onPage(`${ORIGIN}/servizi/`, ['implementazione AI', 'consulenza IT e revamping', 'sviluppo software su misura']);
  if (pages[`${ORIGIN}/en/services/`]) onPage(`${ORIGIN}/en/services/`, ['AI implementation', 'IT consulting and system revamping', 'custom software development']);
  if (pages[`${ORIGIN}/formazione/`]) onPage(`${ORIGIN}/formazione/`, ['Informatica di base', 'Sicurezza informatica di base', 'AI base', 'AI avanzata', 'Informatica avanzata']);
  // the claims of llms.txt also exist on the built page that carries them (see the map below)
  const homeTokens = (url, tokens) => {
    if (!pages[url]) return;
    for (const t of tokens) text(url).includes(t.toLowerCase()) || fail(`llms.txt says "${t}" but it is not on ${url}`);
  };
  const levels = (re) => [...llm.matchAll(re)].map((m) => `${m[1]} ${m[2]}`);
  const itLevels = levels(/\b(italiano|inglese|spagnolo) \(([^)]+)\)/g), enLevels = levels(/\b(Italian|English|Spanish) \(([^)]+)\)/g);
  if (itLevels.length !== 3 || enLevels.length !== 3) fail(`expected 3 spoken-language levels per block (found ${itLevels.length} and ${enLevels.length})`);
  // page-token map (task 022): which token must appear on which built page
  homeTokens(`${ORIGIN}/`, ['Brescia', 'Lumezzane']);
  homeTokens(`${ORIGIN}/en/`, ['Brescia', 'Lumezzane']);
  homeTokens(`${ORIGIN}/servizi/`, ['La prima chiamata è gratuita', 'senza nomi']);
  homeTokens(`${ORIGIN}/en/services/`, ['The first call is free', 'without names']);
  homeTokens(`${ORIGIN}/chi-sono/`, [...itLevels, 'Ingegneria informatica', 'oltre dieci anni']);
  homeTokens(`${ORIGIN}/en/about/`, [...enLevels, 'Computer Engineering', 'more than ten years']);
  homeTokens(`${ORIGIN}/servizi/ai-aziendale-on-premise-o-cloud/`, ['on-premise', 'cloud', 'AI aziendale']);
  homeTokens(`${ORIGIN}/en/services/on-premise-or-cloud-ai/`, ['on-premise', 'cloud', 'AI for companies']);
  homeTokens(`${ORIGIN}/servizi/sviluppo-software-su-misura/`, ['automazioni', 'web app', 'dashboard']);
  homeTokens(`${ORIGIN}/en/services/custom-software-development/`, ['automations', 'web apps', 'dashboards']);
  homeTokens(`${ORIGIN}/contatti/`, ['entro 24 ore lavorative', 'solo saltuariamente']);
  homeTokens(`${ORIGIN}/en/contact/`, ['within 24 working hours', 'only occasionally']);
  if (pages[`${ORIGIN}/en/training/`]) onPage(`${ORIGIN}/en/training/`, ['Basic IT skills', 'Cybersecurity basics', 'AI basics', 'Advanced AI', 'Advanced IT skills']);
  // the course-language sentence is visible on each Formazione page, and every Course node says inLanguage "it"
  homeTokens(`${ORIGIN}/formazione/`, ['I corsi si tengono in italiano; in inglese su richiesta.']);
  homeTokens(`${ORIGIN}/en/training/`, ['Courses are taught in Italian; in English on request.']);
  for (const u of [`${ORIGIN}/formazione/`, `${ORIGIN}/en/training/`]) {
    if (!pages[u]) continue;
    const ld = pages[u].html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const courses = (ld ? JSON.parse(ld)['@graph'] : []).filter((n) => n['@type'] === 'Course');
    if (courses.length !== 5 || courses.some((c) => c.inLanguage !== 'it')) fail(`${u}: expected 5 Course nodes, each with inLanguage "it" (found ${courses.map((c) => c.inLanguage).join(',')})`);
  }
});

group('favicons: files (ICO 16/32/48, PNG 48x48, PNG 180x180) and the four <link> tags on every page', (fail) => {
  const need = ['favicon.svg', 'favicon.ico', 'favicon-48x48.png', 'apple-touch-icon.png'];
  for (const f of need) if (!existsSync(join(dist, f))) fail(`dist/${f} is missing`);
  if (existsSync(join(dist, 'favicon.ico'))) {
    const d = readFileSync(join(dist, 'favicon.ico'));
    const [r, t, n] = [d.readUInt16LE(0), d.readUInt16LE(2), d.readUInt16LE(4)];
    const sizes = Array.from({ length: n }, (_, i) => `${d[6 + 16 * i] || 256}x${d[7 + 16 * i] || 256}`).join(',');
    if (r !== 0 || t !== 1 || sizes !== '16x16,32x32,48x48') fail(`favicon.ico header ${r} ${t} ${n} sizes ${sizes}`);
  }
  const png = (f, w, h) => {
    if (!existsSync(join(dist, f))) return;
    const d = readFileSync(join(dist, f));
    if (d.readUInt32BE(0) !== 0x89504e47 || d.readUInt32BE(16) !== w || d.readUInt32BE(20) !== h) fail(`${f} is not a ${w}x${h} PNG`);
  };
  png('favicon-48x48.png', 48, 48);
  png('apple-touch-icon.png', 180, 180);
  const tags = [
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<link rel="icon" href="/favicon.ico" sizes="32x32">',
    '<link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  ];
  const norm = (h) => h.replace(/\s*\/>/g, '>');
  for (const [url, p] of Object.entries(pages)) {
    const html = norm(p.html);
    for (const tag of tags) if (count(html, new RegExp(tag.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'), 'g')) !== 1) fail(`${url}: tag ${tag} not present exactly once`);
  }
});

// ---- Open Graph card (task 009) ------------------------------------------------------------------------
// Independent references, written out here on purpose (not read from the site files): the file name, the
// size limits and the alt text of each language.
const OG_FILE = 'og-image.png';
const OG_PATH = `/${OG_FILE}`;
const OG_MAX_BYTES = 307200;
const OG_ALLOWED_CHUNKS = ['IHDR', 'PLTE', 'tRNS', 'sRGB', 'gAMA', 'cHRM', 'pHYs', 'IDAT', 'IEND'];
const OG_ALT = {
  it: 'Massimo Bergi \u2014 Consulente IT e AI a Brescia',
  en: 'Massimo Bergi \u2014 IT and AI Consultant in Brescia, Italy',
};
const ogDist = join(dist, OG_FILE);
const ogPublic = join(root, 'public', OG_FILE);
const ogBuf = existsSync(ogDist) ? readFileSync(ogDist) : null;

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
// Walks the chunks of a PNG; returns the chunk list and the structural problems found.
function readPng(buf) {
  const problems = [];
  const chunks = [];
  if (buf.length < 8 || buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    problems.push('not a PNG (bad signature)');
    return { chunks, problems };
  }
  let i = 8;
  while (i < buf.length) {
    if (i + 12 > buf.length) { problems.push('truncated chunk header'); break; }
    const len = buf.readUInt32BE(i);
    const type = buf.subarray(i + 4, i + 8).toString('latin1').replace(/[^\x20-\x7e]/g, '?');
    if (i + 12 + len > buf.length) { problems.push(`chunk ${type} runs past the end of the file`); break; }
    const body = buf.subarray(i + 8, i + 8 + len);
    const stored = buf.readUInt32BE(i + 8 + len);
    const good = crc32(buf.subarray(i + 4, i + 8 + len)) === stored;
    chunks.push({ type, len, body, good });
    i += 12 + len;
    if (type === 'IEND') break;
  }
  if (i < buf.length) problems.push(`${buf.length - i} byte(s) after IEND`);
  return { chunks, problems };
}
const ogPng = ogBuf ? readPng(ogBuf) : null;
const ogIhdr = ogPng?.chunks[0]?.type === 'IHDR' && ogPng.chunks[0].len === 13 ? ogPng.chunks[0].body : null;
const ogDim = ogIhdr ? { w: ogIhdr.readUInt32BE(0), h: ogIhdr.readUInt32BE(4), depth: ogIhdr[8], colour: ogIhdr[9] } : null;

group('og-image.png: present in dist/ and public/, byte-identical', (fail) => {
  if (!existsSync(ogDist)) fail('dist/og-image.png is missing');
  if (!existsSync(ogPublic)) fail('public/og-image.png is missing');
  if (ogBuf && existsSync(ogPublic) && !ogBuf.equals(readFileSync(ogPublic))) fail('dist/og-image.png differs from public/og-image.png');
});

group('og-image.png: valid PNG (IHDR first, IEND last, every CRC, exactly 1200x630, 8-bit RGB/RGBA, at most 300 KB)', (fail) => {
  if (!ogBuf) return fail('dist/og-image.png is missing');
  for (const p of ogPng.problems) fail(p);
  const { chunks } = ogPng;
  if (chunks[0]?.type !== 'IHDR') fail(`first chunk is ${chunks[0]?.type ?? 'missing'}, not IHDR`);
  if (chunks[chunks.length - 1]?.type !== 'IEND') fail(`last chunk is ${chunks[chunks.length - 1]?.type ?? 'missing'}, not IEND`);
  chunks.forEach((c, n) => { if (!c.good) fail(`CRC of chunk ${n + 1} (${c.type}) is wrong`); });
  if (!chunks.some((c) => c.type === 'IDAT')) fail('no IDAT chunk');
  if (ogDim) {
    if (ogDim.w !== 1200) fail(`width is ${ogDim.w}, expected 1200`);
    if (ogDim.h !== 630) fail(`height is ${ogDim.h}, expected 630`);
    if (ogDim.depth !== 8 || (ogDim.colour !== 2 && ogDim.colour !== 6)) fail(`bit depth ${ogDim.depth} / colour type ${ogDim.colour}, expected 8-bit RGB (2) or RGBA (6)`);
  } else fail('IHDR missing or not 13 bytes: dimensions unreadable');
  if (ogBuf.length > OG_MAX_BYTES) fail(`file is ${ogBuf.length} bytes, over the ${OG_MAX_BYTES} limit`);
});

group('og-image.png: only IHDR, PLTE, tRNS, sRGB, gAMA, cHRM, pHYs, IDAT, IEND chunks (no text, Exif, time or unknown chunk)', (fail) => {
  if (!ogBuf) return fail('dist/og-image.png is missing');
  for (const c of ogPng.chunks) if (!OG_ALLOWED_CHUNKS.includes(c.type)) fail(`chunk ${c.type} is not allowed (metadata or unknown chunk)`);
});

// <meta> tags of a page as a list of { attr (property or name), key (its value), content }.
const metaTags = (html) => (html.match(/<meta\b[^>]*>/g) ?? []).map((t) => {
  const m = t.match(/\b(property|name)="([^"]*)"/);
  return { attr: m?.[1], key: m?.[2], content: t.match(/\bcontent="([^"]*)"/)?.[1] };
});
const OG_KEYS = ['og:image', 'og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:image', 'twitter:image:alt', 'twitter:card'];
// Sitemap origin: that of the first <loc>; every <loc> must share it.
const smOrigins = [...new Set(entries.map((e) => { try { return new URL(e.loc).origin; } catch { return `invalid:${e.loc}`; } }))];
const sitemapOrigin = smOrigins.length === 1 ? smOrigins[0] : undefined;
const ogImagePathInSite = siteTs.match(/ogImage:\s*\{\s*path:\s*'([^']+)'/)?.[1];

group('og:image tags on every built page: one of each, equal image URLs, real size, Twitter large card, alt of the page language', (fail) => {
  if (!sitemapOrigin) fail(`sitemap <loc> values do not share one origin: ${smOrigins.join(' ')}`);
  if (sitemapOrigin && siteVal('origin') !== sitemapOrigin) fail(`site.ts origin ${siteVal('origin')} differs from the sitemap origin ${sitemapOrigin}`);
  if (ogImagePathInSite !== OG_PATH) fail(`site.ts ogImage.path is ${ogImagePathInSite}, expected ${OG_PATH}`);
  const alts = {};
  for (const [url, p] of Object.entries(pages)) {
    const tags = metaTags(p.html);
    const get = (k) => tags.filter((t) => t.key === k);
    for (const k of OG_KEYS) if (get(k).length !== 1) fail(`${url}: ${k} appears ${get(k).length} times (expected once)`);
    for (const t of tags) if (/^(?:og:image|twitter:image)/.test(t.key ?? '') && !OG_KEYS.includes(t.key)) fail(`${url}: unexpected tag ${t.key}`);
    // Open Graph tags are read from property=, Twitter tags from name=: the other attribute is not the standard one (task 018)
    for (const t of tags) {
      if (/^og:/.test(t.key ?? '') && t.attr !== 'property') fail(`${url}: ${t.key} uses ${t.attr}= (Open Graph tags need property=)`);
      if (/^twitter:/.test(t.key ?? '') && t.attr !== 'name') fail(`${url}: ${t.key} uses ${t.attr}= (Twitter tags need name=)`);
    }
    const v = (k) => get(k)[0]?.content;
    const lang = p.html.match(/<html lang="([^"]*)"/)?.[1];
    const img = v('og:image'), timg = v('twitter:image');
    if (img !== timg) fail(`${url}: og:image (${img}) differs from twitter:image (${timg})`);
    for (const [k, u] of [['og:image', img], ['twitter:image', timg]]) {
      let parsed;
      try { parsed = new URL(u); } catch { continue; } // a relative or missing URL is reported by the URL group
      if (parsed.pathname !== OG_PATH || parsed.search || parsed.hash) fail(`${url}: ${k} path is ${parsed.pathname}${parsed.search}${parsed.hash}, expected ${OG_PATH}`);
      else if (!existsSync(join(dist, parsed.pathname))) fail(`${url}: ${k} points to ${parsed.pathname}, which is not in dist/`);
    }
    if (v('og:image:type') !== 'image/png') fail(`${url}: og:image:type is ${v('og:image:type')}, expected image/png`);
    if (ogDim) {
      if (v('og:image:width') !== String(ogDim.w)) fail(`${url}: og:image:width ${v('og:image:width')} differs from the real width ${ogDim.w}`);
      if (v('og:image:height') !== String(ogDim.h)) fail(`${url}: og:image:height ${v('og:image:height')} differs from the real height ${ogDim.h}`);
    } else fail(`${url}: real image size unreadable, cannot compare og:image:width/height`);
    if (v('twitter:card') !== 'summary_large_image') fail(`${url}: twitter:card is ${v('twitter:card')}, expected summary_large_image`);
    const alt = v('og:image:alt'), talt = v('twitter:image:alt');
    if (!alt || !talt) fail(`${url}: og:image:alt or twitter:image:alt is empty or missing`);
    if (alt !== talt) fail(`${url}: og:image:alt and twitter:image:alt differ`);
    if (!OG_ALT[lang]) fail(`${url}: <html lang> is "${lang}", expected it or en`);
    else if (alt !== OG_ALT[lang]) fail(`${url}: og:image:alt "${alt}" is not the ${lang} text "${OG_ALT[lang]}"`);
    if (lang) alts[lang] = alt;
    // the card is not described in the structured data (task 009, P8): no "image" key, no ImageObject
    for (const m of p.html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
      const hasImage = (n) => (Array.isArray(n) ? n.some(hasImage) : n && typeof n === 'object' ? 'image' in n || n['@type'] === 'ImageObject' || Object.values(n).some(hasImage) : false);
      if (hasImage(JSON.parse(m[1]))) fail(`${url}: JSON-LD holds an "image" key or an ImageObject`);
    }
  }
  if (alts.it !== undefined && alts.it === alts.en) fail('the Italian and the English alt text are the same');
});

group('og:image and twitter:image URLs: absolute https on the sitemap origin; no relative, http, www or external host', (fail) => {
  for (const [url, p] of Object.entries(pages)) {
    for (const t of metaTags(p.html)) {
      if (t.key !== 'og:image' && t.key !== 'twitter:image') continue;
      const u = t.content ?? '';
      if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) { fail(`${url}: ${t.key} is a relative URL (${u || 'empty'})`); continue; }
      if (u.startsWith('http://')) fail(`${url}: ${t.key} uses http:// (${u})`);
      else if (!u.startsWith('https://')) fail(`${url}: ${t.key} does not start with https:// (${u})`);
      let host;
      try { host = new URL(u).origin; } catch { fail(`${url}: ${t.key} is not a valid URL (${u})`); continue; }
      if (/^(?:https?:)?\/\/www\./i.test(u)) fail(`${url}: ${t.key} uses a www. host (${u})`);
      else if (sitemapOrigin && host !== sitemapOrigin && !u.startsWith('http://')) fail(`${url}: ${t.key} is on ${host}, not on the site origin ${sitemapOrigin}`);
    }
  }
});

// ---- Home structured data: one WebSite per language (task 018) --------------------------------------------
group('Home JSON-LD: the WebSite node has its own @id and url per language (/#website on it, /en/#website on en)', (fail) => {
  const want = [[`${ORIGIN}/`, 'it'], [`${ORIGIN}/en/`, 'en']];
  for (const [url, lang] of want) {
    if (!pages[url]) { fail(`${url}: built page missing`); continue; }
    const ld = pages[url].html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const sites = (ld ? JSON.parse(ld)['@graph'] : []).filter((n) => n['@type'] === 'WebSite');
    if (sites.length !== 1) { fail(`${url}: ${sites.length} WebSite nodes (expected 1)`); continue; }
    if (sites[0]['@id'] !== `${url}#website`) fail(`${url}: WebSite @id is ${sites[0]['@id']}, expected ${url}#website`);
    if (sites[0].url !== url) fail(`${url}: WebSite url is ${sites[0].url}, expected ${url}`);
    if (sites[0].inLanguage !== lang) fail(`${url}: WebSite inLanguage is ${sites[0].inLanguage}, expected ${lang}`);
  }
});

// ---- the sixteen built pages: prices, certificates, the engineer title, placeholders (D-007, D-038, D-041, D-005) ------
// Same ideas as the greps of docs/testing.md, run on the markup of each page (style blocks excluded). The only
// allowance: the label of the maintainer's own third-party certifications on the two Chi sono pages.
group('built pages: no price, no certificate wording, no "Ingegnere"/"Ing.", no placeholder (Chi sono certifications label allowed)', (fail) => {
  const rules = [
    ['price', /€|\beuros?\b|prezz|\bprice|pricing/i],
    ['certificate', /attestat|certificat|certificazion|certified/i],
    ['engineer title', /ingegnere|\bing\./i],
    ['placeholder', /DA COMPILARE|ipotesi|lorem ipsum/i],
  ];
  const allowed = { [`${ORIGIN}/chi-sono/`]: ['Certificazioni principali'], [`${ORIGIN}/en/about/`]: ['Main certifications'] };
  for (const [url, p] of Object.entries(pages)) {
    let h = p.html.replace(/<style[\s\S]*?<\/style>/gi, ' ');
    // The credential links of the two Chi sono pages (task 063): the word is only inside a third-party URL.
    if (url in allowed) h = h.replace(/href="https:\/\/(?:learn\.mit\.edu|certificate\.datatalks\.club|www\.coursera\.org|www\.skills\.google)\/[^"]*"/g, 'href=""');
    for (const a of allowed[url] ?? []) {
      if (count(h, new RegExp(a, 'g')) !== 1) fail(`${url}: the allowed label "${a}" should appear exactly once`);
      h = h.replace(a, ' ');
    }
    for (const [name, re] of rules) {
      const m = h.match(re);
      if (m) fail(`${url}: ${name} "${h.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, ' ')}"`);
    }
  }
});

// ---- header menu (task 022, D-046, D-015) ------------------------------------------------------------------
// Independent reference, written out here: the four menu items of each language, in order.
const MENU = {
  it: [['Servizi', '/servizi/'], ['Formazione', '/formazione/'], ['Chi sono', '/chi-sono/'], ['Contatti', '/contatti/']],
  en: [['Services', '/en/services/'], ['Training', '/en/training/'], ['About', '/en/about/'], ['Contact', '/en/contact/']],
};
const HOME_OF = { it: '/', en: '/en/' };
// The four child pages of Servizi (task 026): not menu items.
const SEARCH_CHILDREN = PAGE_PAIRS.slice(2, 4).flat();
const urlPath = (url) => url.slice(ORIGIN.length);

group('header menu: four page links in order on every page, aria-current on the current page, brand to the Home, switcher to the equivalent page', (fail) => {
  const otherOf = new Map(PAGE_PAIRS.flatMap(([it, en]) => [[it, en], [en, it]]));
  for (const [url, p] of Object.entries(pages)) {
    const path = urlPath(url);
    const lang = p.html.match(/<html lang="([^"]*)"/)?.[1];
    if (!MENU[lang]) { fail(`${url}: <html lang> is "${lang}"`); continue; }
    const header = p.html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
    const nav = header.match(/<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    if (!nav) { fail(`${path}: no <nav class="site-nav"> in the header`); continue; }
    const items = [...nav.matchAll(/<a href="([^"]*)"([^>]*)>\s*([^<]*?)\s*<\/a>/g)].map((m) => ({ href: m[1], attrs: m[2], label: m[3] }));
    const want = MENU[lang];
    if (items.map((i) => `${i.label}|${i.href}`).join() !== want.map(([l, h]) => `${l}|${h}`).join()) fail(`${path}: menu is [${items.map((i) => `${i.label} ${i.href}`).join(', ')}], expected [${want.map(([l, h]) => `${l} ${h}`).join(', ')}]`);
    const current = items.filter((i) => /aria-current="page"/.test(i.attrs)).map((i) => i.href);
    const wantCurrent = want.filter(([, h]) => h === path).map(([, h]) => h);
    if (current.join() !== wantCurrent.join()) fail(`${path}: aria-current="page" on [${current.join(' ')}], expected [${wantCurrent.join(' ')}]`);
    // the two search pages under Servizi (task 026): the parent item "Servizi"/"Services" carries aria-current="true"
    const parent = items.filter((i) => /aria-current="true"/.test(i.attrs)).map((i) => i.href);
    const wantParent = SEARCH_CHILDREN.includes(path) ? [want[0][1]] : [];
    if (parent.join() !== wantParent.join()) fail(`${path}: aria-current="true" on [${parent.join(' ')}], expected [${wantParent.join(' ')}]`);
    if (!/<nav class="site-nav" aria-label="[^"]+"/.test(header)) fail(`${path}: the menu has no aria-label`);
    const brand = header.match(/<a class="brand" href="([^"]*)"/)?.[1];
    if (brand !== HOME_OF[lang]) fail(`${path}: brand link goes to ${brand}, expected ${HOME_OF[lang]}`);
    const sw = header.match(/<a href="([^"]*)" hreflang="[a-z]+"/)?.[1];
    if (sw !== otherOf.get(path)) fail(`${path}: language switcher goes to ${sw}, expected the equivalent page ${otherOf.get(path)}`);
    if (/href="[^"]*#/.test(header)) fail(`${path}: the header holds an anchor link`);
  }
});

// ---- titles and descriptions (task 022) ---------------------------------------------------------------------
group('titles and descriptions: title at most 60 characters, description at most 155, none shared by two pages', (fail) => {
  const seenT = new Map(), seenD = new Map();
  for (const [url, p] of Object.entries(pages)) {
    const path = urlPath(url);
    const title = p.html.match(/<title>([^<]*)<\/title>/)?.[1];
    const desc = p.html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (!title) fail(`${path}: no <title>`);
    else {
      const len = [...unescapeHtml(title)].length;
      if (len > 60) fail(`${path}: title of ${len} characters (max 60)`);
      if (seenT.has(title)) fail(`${path}: title shared with ${seenT.get(title)}`); else seenT.set(title, path);
    }
    if (!desc) fail(`${path}: no meta description`);
    else {
      const len = [...unescapeHtml(desc)].length;
      if (len > 155) fail(`${path}: description of ${len} characters (max 155)`);
      if (seenD.has(desc)) fail(`${path}: description shared with ${seenD.get(desc)}`); else seenD.set(desc, path);
    }
  }
});

// ---- headings: one h1, different from every h2 (task 022) ---------------------------------------------------
group('headings: one h1 per page, its text different from every h2', (fail) => {
  const plain = (s) => unescapeHtml(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  for (const [url, p] of Object.entries(pages)) {
    const path = urlPath(url);
    const h1 = [...p.html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)].map((m) => plain(m[0]));
    if (h1.length !== 1) { fail(`${path}: ${h1.length} h1 elements`); continue; }
    for (const m of p.html.matchAll(/<h2[\s>][\s\S]*?<\/h2>/g)) if (plain(m[0]) === h1[0]) fail(`${path}: an h2 repeats the h1 text "${h1[0]}"`);
  }
});

// ---- Home sections and removed anchors (task 022, D-046) ------------------------------------------------------
group('Home is light: no Servizi, Come lavoro, Casi, Chi sono or Contatti section; two buttons to Contatti and Formazione; no link to a removed anchor', (fail) => {
  for (const [path, contact, training] of [['/', '/contatti/', '/formazione/'], ['/en/', '/en/contact/', '/en/training/']]) {
    const html = pages[`${ORIGIN}${path}`]?.html;
    if (!html) { fail(`${path}: built page missing`); continue; }
    for (const id of ['servizi', 'come-lavoro', 'casi', 'chi-sono', 'contatti', 'services', 'how-i-work', 'cases', 'about', 'contact']) {
      if (html.includes(`id="${id}"`)) fail(`${path}: carries a section with id="${id}"`);
    }
    const buttons = [...html.matchAll(/<a class="button [^"]*" href="([^"]*)">([^<]*)<\/a>/g)].map((m) => `${m[2]}|${m[1]}`);
    const want = path === '/' ? [`Parliamone|${contact}`, `Scopri la formazione|${training}`] : [`Let's talk|${contact}`, `Explore the training|${training}`];
    if (buttons.map((b) => b.replace(/&#39;/g, "'")).join() !== want.join()) fail(`${path}: buttons [${buttons.join(', ')}], expected [${want.join(', ')}]`);
    if (scriptTags(html).filter(isLd).length !== 1 || strayScripts(html).length) fail(`${path}: expected only the JSON-LD script (besides the Umami script and the form script)`);
  }
  // every internal #fragment link of every page points to an id that exists on the page it goes to (a removed Home anchor such as /#contatti fails here)
  for (const [url, p] of Object.entries(pages)) {
    for (const m of p.html.matchAll(/<a [^>]*href="([^"]*#[^"]*)"/g)) {
      const href = m[1];
      if (/^(https?:|mailto:)/.test(href)) continue;
      const [target, frag] = href.split('#');
      const targetUrl = target === '' ? url : `${ORIGIN}${target}`;
      const tp = pages[targetUrl];
      if (!tp) { fail(`${urlPath(url)}: link ${href} goes to no built page`); continue; }
      if (!tp.html.includes(`id="${frag}"`)) fail(`${urlPath(url)}: link ${href}: the id "${frag}" does not exist on the target page`);
    }
  }
  // the Formazione call to action goes to the Contatti page
  for (const [path, contact, label] of [['/formazione/', '/contatti/', 'Richiedi il programma e il preventivo'], ['/en/training/', '/en/contact/', 'Request the programme and a quote']]) {
    const html = pages[`${ORIGIN}${path}`]?.html ?? '';
    if (!new RegExp(`<a class="button button-primary" href="${contact}(\\?tipo=(formazione|training))?">${label}</a>`).test(html)) fail(`${path}: the call to action "${label}" does not go to ${contact}`);
  }
});

// ---- JSON-LD per page (task 022, docs/seo-geo.md) ------------------------------------------------------------
group('JSON-LD: expected node types per page, one Person (same @id, name, jobTitle), only visible values, urls resolve to built pages and ids, no offers/price/image', (fail) => {
  const wantTypes = {
    '/': ['Person', 'ProfessionalService', 'WebSite'],
    '/servizi/': ['Person', 'Service', 'Service', 'Service', 'FAQPage'],
    '/servizi/ai-aziendale-on-premise-o-cloud/': ['WebPage', 'Person', 'Service'],
    '/servizi/sviluppo-software-su-misura/': ['WebPage', 'Person', 'Service'],
    '/formazione/': ['Person', 'Course', 'Course', 'Course', 'Course', 'Course', 'FAQPage'],
    '/chi-sono/': ['AboutPage', 'Person'],
    '/contatti/': ['ContactPage', 'Person', 'ProfessionalService'],
  };
  const jobTitle = { it: 'Consulente IT e AI', en: 'IT and AI Consultant' };
  const visible = (html) => unescapeHtml(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  for (const [url, p] of Object.entries(pages)) {
    const path = urlPath(url);
    const lang = path.startsWith('/en/') ? 'en' : 'it';
    const scripts = [...p.html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    if (path === '/privacy/' || path === '/en/privacy/') { if (scripts.length) fail(`${path}: the Privacy page carries JSON-LD (it carried none before task 022)`); continue; }
    if (scripts.length !== 1) { fail(`${path}: ${scripts.length} JSON-LD scripts (expected 1)`); continue; }
    let ld;
    try { ld = JSON.parse(scripts[0]); } catch (e) { fail(`${path}: JSON-LD does not parse (${e.message})`); continue; }
    const nodes = ld['@graph'] ?? [];
    const itPath = PAGE_PAIRS.find(([a, b]) => a === path || b === path)?.[0] ?? path;
    if (itPath !== '/privacy/') {
      const want = wantTypes[itPath] ?? [];
      if (nodes.map((n) => n['@type']).join() !== want.join()) fail(`${path}: node types [${nodes.map((n) => n['@type']).join(', ')}], expected [${want.join(', ')}]`);
    }
    const persons = nodes.filter((n) => n['@type'] === 'Person');
    for (const n of persons) {
      if (n['@id'] !== `${ORIGIN}/#person`) fail(`${path}: Person @id ${n['@id']}`);
      if (n.name !== 'Massimo Bergi') fail(`${path}: Person name ${n.name}`);
      if (n.jobTitle !== jobTitle[lang]) fail(`${path}: Person jobTitle "${n.jobTitle}", expected "${jobTitle[lang]}"`);
    }
    const text = visible(p.html);
    // values that must be visible on the same page
    const mustShow = [];
    for (const n of nodes) {
      if (n['@type'] === 'Person' && n.description) mustShow.push(n.description);
      if (n['@type'] === 'Person' && n.knowsAbout) mustShow.push(...n.knowsAbout);
      if (n['@type'] === 'Person' && n.alumniOf) mustShow.push(n.alumniOf.name);
      if (n['@type'] === 'Service' || n['@type'] === 'Course') mustShow.push(n.name);
      if (n['@type'] === 'AboutPage' || n['@type'] === 'ContactPage' || n['@type'] === 'WebPage') mustShow.push(n.name);
      if (n['@type'] === 'Service' && n.description) mustShow.push(...n.description.split(/(?<=[.:)])\s+/).slice(0, 1));
    }
    for (const v of mustShow) if (!text.includes(v)) fail(`${path}: JSON-LD value "${String(v).slice(0, 50)}" is not visible on the page`);
    // task 060: every areaServed name is visible on the same page; Lombardia/Lombardy is never a served area
    for (const n of nodes) for (const a of [].concat(n.areaServed ?? [])) {
      const name = typeof a === 'string' ? a : a?.name;
      if (!name || !text.includes(name)) fail(`${path}: areaServed "${name}" is not visible on the page`);
      if (/lombard/i.test(name ?? '')) fail(`${path}: areaServed names Lombardia/Lombardy`);
      if (a?.['@type'] === 'Country' && !(lang === 'it' ? /da remoto in tutta Italia/ : /remotely across Italy/).test(text)) fail(`${path}: areaServed Country without the visible remote-work sentence`);
    }
    // forbidden keys
    const walkKeys = (o, f) => { if (Array.isArray(o)) o.forEach((x) => walkKeys(x, f)); else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) { f(k, x); walkKeys(x, f); } };
    walkKeys(ld, (k) => {
      if (['offers', 'price', 'priceRange', 'priceCurrency', 'image', 'email', 'telephone', 'faxNumber'].includes(k)) fail(`${path}: JSON-LD key "${k}"`);
      if (k === 'address' && itPath !== '/') fail(`${path}: a postal address in the JSON-LD outside the Home`);
    });
    if (itPath === '/contatti/' && /@[a-z0-9-]+\.[a-z]{2,}|\+39/i.test(scripts[0])) fail(`${path}: the Contact JSON-LD holds an email or phone`);
    // urls with a path resolve to a built page; a fragment exists as an id there
    walkKeys(ld, (k, v) => {
      if (k !== 'url' && k !== '@id' || typeof v !== 'string' || !v.startsWith(ORIGIN)) return;
      const [target, frag] = v.split('#');
      if (k === '@id' && !frag) return;
      const isPersonId = v === `${ORIGIN}/#person`;
      if (isPersonId) return;
      if (k === 'url' && !pages[target.endsWith('/') ? target : `${target}/`]) fail(`${path}: JSON-LD url ${v} does not resolve to a built page`);
      if (k === 'url' && frag && !(pages[target]?.html ?? '').includes(`id="${frag}"`)) fail(`${path}: JSON-LD url ${v}: no id "${frag}" on that page`);
    });
  }
  // the Home WebSite is checked by its own group above; the Home Person no longer carries alumniOf, knowsAbout, knowsLanguage
  for (const url of [`${ORIGIN}/`, `${ORIGIN}/en/`]) {
    const ld = pages[url]?.html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const person = ld ? JSON.parse(ld)['@graph'].find((n) => n['@type'] === 'Person') : undefined;
    for (const k of ['alumniOf', 'knowsAbout', 'knowsLanguage']) if (person && k in person) fail(`${urlPath(url)}: the Home Person still has ${k} (not visible there)`);
  }
});

// ---- the two search pages under Servizi (task 026) ---------------------------------------------------------
// Independent reference, written out here: URL, target words in title and h1, the Servizi page they hang under.
const SEARCH_PAGES = [
  { path: '/servizi/ai-aziendale-on-premise-o-cloud/', lang: 'it', words: ['on-premise', 'cloud'], parent: '/servizi/', other: '/servizi/sviluppo-software-su-misura/', contact: '/contatti/' },
  { path: '/en/services/on-premise-or-cloud-ai/', lang: 'en', words: ['on-premise', 'cloud'], parent: '/en/services/', other: '/en/services/custom-software-development/', contact: '/en/contact/' },
  { path: '/servizi/sviluppo-software-su-misura/', lang: 'it', words: ['sviluppo software su misura', 'Brescia'], parent: '/servizi/', other: '/servizi/ai-aziendale-on-premise-o-cloud/', contact: '/contatti/' },
  { path: '/en/services/custom-software-development/', lang: 'en', words: ['custom software development', 'Brescia'], parent: '/en/services/', other: '/en/services/on-premise-or-cloud-ai/', contact: '/en/contact/' },
];
group('search pages: target words in title and h1, WebPage/Service JSON-LD, links to Servizi, to the other page and to Contatti, no claim that 40 people use it, no script but JSON-LD', (fail) => {
  const plain = (h) => unescapeHtml(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  for (const sp of SEARCH_PAGES) {
    const p = pages[`${ORIGIN}${sp.path}`];
    if (!p) { fail(`${sp.path}: built page missing`); continue; }
    const title = unescapeHtml(p.html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    const h1 = plain(p.html.match(/<h1[\s>][\s\S]*?<\/h1>/)?.[0] ?? '');
    for (const w of sp.words) {
      if (!title.toLowerCase().includes(w.toLowerCase())) fail(`${sp.path}: title "${title}" lacks "${w}"`);
      if (!h1.toLowerCase().includes(w.toLowerCase())) fail(`${sp.path}: h1 "${h1}" lacks "${w}"`);
    }
    const main = p.html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
    const hrefs = [...main.matchAll(/<a [^>]*href="([^"#]*)(?:#[^"]*)?"/g)].map((m) => m[1]);
    for (const [name, h] of [['Servizi', sp.parent], ['the other search page', sp.other], ['Contatti', sp.contact]]) if (!hrefs.includes(h)) fail(`${sp.path}: no link to ${name} (${h})`);
    if (!new RegExp(`<a class="button button-primary" href="${sp.contact}">`).test(main)) fail(`${sp.path}: the call to action does not go to ${sp.contact}`);
    const scripts = scriptTags(p.html).filter(isLd);
    if (scripts.length !== 1 || strayScripts(p.html).length) fail(`${sp.path}: scripts other than one JSON-LD (besides the allowed Umami script)`);
    const text = plain(main);
    if (/utilizz/i.test(text.replace(/dipendenti utilizzatori/g, ''))) fail(`${sp.path}: the word "utilizz" appears outside "dipendenti utilizzatori"`);
    for (const m of text.matchAll(/\b40\b/g)) {
      const around = text.slice(Math.max(0, m.index - 60), m.index + 30);
      if (!/(scalare fino a circa|scale up to about) 40/.test(around)) fail(`${sp.path}: "40" outside "scalare fino a circa 40"/"scale up to about 40": "${around}"`);
    }
    // JSON-LD
    const ld = JSON.parse(p.html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? 'null');
    const nodes = ld?.['@graph'] ?? [];
    const page = nodes.find((n) => n['@type'] === 'WebPage'), service = nodes.find((n) => n['@type'] === 'Service');
    if (!page || !service) { fail(`${sp.path}: WebPage or Service node missing`); continue; }
    if (page.inLanguage !== sp.lang) fail(`${sp.path}: WebPage inLanguage ${page.inLanguage}`);
    if (page.url !== `${ORIGIN}${sp.path}` || page.name !== h1) fail(`${sp.path}: WebPage url or name differ from the page and its h1`);
    if (page.isPartOf?.['@id'] !== `${ORIGIN}${HOME_OF[sp.lang]}#website`) fail(`${sp.path}: WebPage isPartOf is ${JSON.stringify(page.isPartOf)}`);
    if (page.about?.['@id'] !== service['@id']) fail(`${sp.path}: WebPage about is not the Service node`);
    if (service.provider?.['@id'] !== `${ORIGIN}/#person`) fail(`${sp.path}: Service provider is not the shared Person @id`);
    const territory = sp.lang === 'it' ? 'Lavoro in presenza a Brescia e provincia e da remoto in tutta Italia.' : 'I work in person in Brescia and its province and remotely across Italy.';
    const isPageB = sp.path.includes('software');
    if (!isPageB && 'areaServed' in service) fail(`${sp.path}: areaServed on the page without a territory sentence`);
    if (isPageB) {
      if (!text.includes(territory)) fail(`${sp.path}: territory sentence missing`);
      const want = sp.lang === 'it' ? 'Brescia e provincia' : 'Brescia and its province';
      if (text.includes(territory) && !(Array.isArray(service.areaServed) && service.areaServed.some((a) => a.name === want))) fail(`${sp.path}: areaServed "${want}" missing next to the visible territory sentence`);
    }
    if (service.url !== `${ORIGIN}${sp.path}`) fail(`${sp.path}: Service url ${service.url}`);
    if (!text.includes(service.name)) fail(`${sp.path}: Service name "${service.name}" is not visible`);
  }
  // Servizi links to both search pages, from the right block
  for (const [path, a, b] of [['/servizi/', SEARCH_PAGES[0].path, SEARCH_PAGES[2].path], ['/en/services/', SEARCH_PAGES[1].path, SEARCH_PAGES[3].path]]) {
    const html = pages[`${ORIGIN}${path}`]?.html ?? '';
    const at = (h) => [...html.matchAll(new RegExp(`href="${h}"`, 'g'))].map((m) => m.index);
    const [ia, ib] = [at(a), at(b)];
    if (ia.length !== 1 || ib.length !== 1) fail(`${path}: expected one link to each search page (found ${ia.length} and ${ib.length})`);
    else {
      // the AI link sits after the first service heading and before the IT support block; the software link after it
      const h3 = [...html.matchAll(/<h3>/g)].map((m) => m.index);
      if (!(h3[0] < ia[0] && ia[0] < h3[1] && h3[1] < h3[2] && h3[2] < ib[0])) fail(`${path}: the links are not in the AI block then the software block`);
    }
  }
});

// Optional live mode: fetches the card and the sixteen pages from a running server (astro preview, or the site once published).
// ---- form and analytics flags (task 030, D-017, D-019) ---------------------------------------------------------
// The expected state is the committed one in src/content/features.ts, or "both on" when the local test build is used
// (PUBLIC_FEATURES_TEST=live, never in CI). A feature that is off leaves no trace in dist/; a feature that is on is complete.
group('form and analytics flags: dist matches src/content/features.ts; off = no trace; on = complete, same structure in both languages, one Umami script, no cookie or localStorage', (fail) => {
  const feat = readFileSync(join(root, 'src/content/features.ts'), 'utf8');
  const test = process.env.PUBLIC_FEATURES_TEST === 'live';
  const flag = (name) => test || new RegExp(`${name}:\\s*true`).test(feat);
  const formOn = flag('contactFormLive'), statsOn = flag('analyticsLive');
  const all = Object.entries(pages);
  const hasForm = (html) => /<form[\s>]/.test(html);
  // dist must reflect the flags
  for (const [url, p] of all) {
    const path = urlPath(url);
    const umami = scriptTags(p.html).filter(isUmami);
    if (!statsOn) {
      // The published Privacy pair already names the host as plain text (and check:keyfacts requires it); nowhere else, and never as a link or script.
      const named = /stats\.massimobergi\.io/.test(p.html);
      if (named && !PRIVACY.includes(path)) fail(`${path}: mentions stats.massimobergi.io while analyticsLive is false`);
      if (named && /(href|src)="[^"]*stats\.massimobergi\.io/.test(p.html)) fail(`${path}: links to stats.massimobergi.io while analyticsLive is false`);
      if (/<script[^>]*\ssrc=/.test(p.html)) fail(`${path}: an external script while analyticsLive is false`);
    } else {
      if (umami.length !== 1) fail(`${path}: ${umami.length} Umami scripts (expected 1)`);
      else {
        const a = umami[0].attrs;
        if (!/\sdefer(\s|=|$)/.test(a)) fail(`${path}: the Umami script is not deferred`);
        if (!/data-website-id="[0-9a-f-]{36}"/i.test(a)) fail(`${path}: the Umami script has no website ID (UUID)`);
        if (!a.includes('data-do-not-track="true"')) fail(`${path}: the Umami script lacks data-do-not-track`);
        if (!p.html.slice(0, p.html.indexOf('</head>')).includes(umami[0].attrs)) fail(`${path}: the Umami script is not in the head`);
      }
      const ext = [...p.html.matchAll(/<script[^>]*\ssrc="([^"]*)"/g)].map((m) => m[1]);
      if (ext.some((u) => u !== UMAMI_SRC)) fail(`${path}: a script source other than Umami: ${ext.filter((u) => u !== UMAMI_SRC).join(', ')}`);
    }
    const isContatti = CONTATTI.includes(path);
    if (!formOn || !isContatti) {
      if (hasForm(p.html)) fail(`${path}: carries a <form> (form ${formOn ? 'is live but this is not a Contatti page' : 'is not live'})`);
      if (/api\/contact/.test(p.html)) fail(`${path}: mentions api/contact`);
      if (scriptTags(p.html).some(isFormJs)) fail(`${path}: carries the form script`);
    }
    if (/localStorage|sessionStorage|document\.cookie/.test(p.html)) fail(`${path}: uses cookies or web storage`);
  }
  if (!formOn || !statsOn) {
    // belt and braces on the raw files: nothing of the off features anywhere in dist/
    for (const f of walk(dist).filter((f) => /\.(html|js|css|xml|txt|json)$/.test(f))) {
      const t = read(f);
      const where = relative(dist, f);
      if (!formOn && /api\/contact/.test(t)) fail(`${where}: mentions api/contact while the form is not live`);
      if (!statsOn && /stats\.massimobergi\.io/.test(t) && !/^(en\/)?privacy\/index\.html$/.test(where)) fail(`${where}: mentions stats.massimobergi.io while analytics is not live`);
    }
  }
  if (!formOn) return;
  // the form is live: both Contatti pages, same structure, all D-036 fields
  const forms = {};
  for (const path of CONTATTI) {
    const html = pages[`${ORIGIN}${path}`]?.html ?? '';
    const lang = path.startsWith('/en/') ? 'en' : 'it';
    const m = html.match(/<form[\s\S]*?<\/form>/);
    if (!m) { fail(`${path}: no form`); continue; }
    forms[lang] = m[0];
    const f = m[0];
    const controls = [...f.matchAll(/<(input|select|textarea)\b([^>]*)>/g)].map((c) => ({ tag: c[1], attrs: c[2], name: c[2].match(/\bname="([^"]*)"/)?.[1] }));
    const names = controls.map((c) => c.name).join();
    if (names !== 'name,email,organisation,phone,request_type,message,consent,website') fail(`${path}: fields [${names}]`);
    const byName = Object.fromEntries(controls.map((c) => [c.name, c]));
    for (const n of ['organisation', 'phone', 'website']) if (byName[n] && /\brequired\b/.test(byName[n].attrs)) fail(`${path}: ${n} is required`);
    for (const n of ['name', 'email', 'request_type', 'message', 'consent']) if (byName[n] && !/\brequired\b/.test(byName[n].attrs)) fail(`${path}: ${n} is not required`);
    for (const c of controls) {
      const id = c.attrs.match(/\bid="([^"]*)"/)?.[1];
      if (!id || !new RegExp(`<label for="${id}"`).test(f)) fail(`${path}: field ${c.name} has no label`);
    }
    const opts = [...(f.match(/<select[\s\S]*?<\/select>/)?.[0] ?? '').matchAll(/<option value="([^"]*)"/g)].map((o) => o[1]).filter(Boolean);
    if (opts.join() !== 'ai,it-support,development,training,other') fail(`${path}: request types [${opts.join()}]`);
    const hp = byName.website?.attrs ?? '';
    if (!/tabindex="-1"/.test(hp) || !/autocomplete="off"/.test(hp) || /type="hidden"/.test(hp) || !/type="text"/.test(hp)) fail(`${path}: honeypot is not a plain text input with tabindex -1 and autocomplete off`);
    const privacy = lang === 'en' ? '/en/privacy/' : '/privacy/';
    if (!new RegExp(`<label for="f-consent">[^<]*<a href="${privacy}">`).test(f)) fail(`${path}: the consent label does not link to ${privacy}`);
    if (!/<noscript>[\s\S]*mailto:/.test(html)) fail(`${path}: no <noscript> with the public email`);
    if (!/href="mailto:/.test(html.replace(/<noscript>[\s\S]*?<\/noscript>/, ''))) fail(`${path}: the public email is no longer on the page`);
    const js = scriptTags(html).filter(isFormJs);
    if (js.length !== 1) fail(`${path}: ${js.length} form scripts (expected 1)`);
    else if (Buffer.byteLength(js[0].body) > 3072) fail(`${path}: the form script is ${Buffer.byteLength(js[0].body)} bytes (max 3072)`);
    if (js[0] && /\bsrc=/.test(js[0].attrs)) fail(`${path}: the form script is not inline`);
    if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${path}: not exactly one h1`);
  }
  if (forms.it && forms.en) {
    const skel = (h) => [...h.matchAll(/<([a-z0-9]+)(?:[^>]*?class="([^"]*)")?[^>]*>/g)].map((m) => `${m[1]}.${m[2] ?? ''}`).join(' ');
    if (skel(forms.it) !== skel(forms.en)) fail('the Italian and English forms have different structure');
  }
  // the Formazione links carry the pre-selection in both languages
  for (const [path, tipo] of [['/formazione/', 'formazione'], ['/en/training/', 'training']]) {
    const html = pages[`${ORIGIN}${path}`]?.html ?? '';
    const n = (html.match(new RegExp(`href="[^"]*\\?tipo=${tipo}&#38;programma=[a-z-]+"|href="[^"]*\\?tipo=${tipo}&amp;programma=[a-z-]+"`, 'g')) ?? []).length;
    if (n !== 5) fail(`${path}: ${n} programme links with ?tipo=${tipo}&programma=... (expected 5)`);
    if (!new RegExp(`href="${path.startsWith('/en/') ? '/en/contact/' : '/contatti/'}\\?tipo=${tipo}"`).test(html)) fail(`${path}: the call to action has no ?tipo=${tipo}`);
  }
});

if (baseArg === undefined) {
  console.log('skip live og-image.png and pages (no --base <url> given)');
} else {
  await groupAsync(`live ${baseArg}: og-image.png (200, image/png, no redirect, same bytes as dist/) and the sixteen pages (200, no redirect)`, async (fail) => {
    let base;
    try {
      base = new URL(baseArg);
      if (!/^https?:$/.test(base.protocol)) throw new Error('not http(s)');
    } catch { return fail(`--base "${baseArg}" is not an http(s) URL`); }
    const get = async (path) => {
      const u = new URL(path, base).href;
      try {
        const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
        return { u, r, body: Buffer.from(await r.arrayBuffer()) };
      } catch (e) {
        fail(`${u}: request failed (${e.cause?.code ?? e.message})`);
        return null;
      }
    };
    const status = ({ u, r }) => {
      if (r.status >= 300 && r.status < 400) fail(`${u}: redirect ${r.status} to ${r.headers.get('location')}`);
      else if (r.status !== 200) fail(`${u}: status ${r.status}, expected 200`);
      return r.status === 200;
    };
    const img = await get(OG_PATH);
    if (img && status(img)) {
      const ct = img.r.headers.get('content-type') ?? '';
      if (!ct.startsWith('image/png')) fail(`${img.u}: content-type "${ct}", expected image/png`);
      if (!ogBuf) fail('dist/og-image.png is missing: cannot compare the bytes');
      else if (!img.body.equals(ogBuf)) fail(`${img.u}: body differs from dist/og-image.png`);
    }
    for (const url of Object.keys(pages)) {
      const pg = await get(new URL(url).pathname);
      if (pg) status(pg);
    }
  });
}

console.log(failures.length ? `\ncheck:seo FAILED: ${failures.length} problem(s)` : `\ncheck:seo passed: ${groups.length} check groups`);
process.exit(failures.length ? 1 : 0);
