// Checks of the files that search engines and AI tools read: sitemap.xml, robots.txt, llms.txt and the
// favicons and the Open Graph card, against the built pages (tasks 005, 009 and 018). Node built-ins only; no dependency.
// Run after `npm run build`:  npm run check:seo   (or: node scripts/check-seo.mjs [site-root] [--base <url>])
// Prints one line per check group and exits 1 if any check fails.
// --base <url> (optional) also fetches og-image.png and the six pages from a running server (astro preview or the live site).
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
const failures = [];
const groups = [];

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

group('sitemap: pages and URLs (6 entries = the built pages, absolute https URLs with a trailing slash)', (fail) => {
  if (!sm) return fail('dist/sitemap.xml is missing');
  const built = Object.keys(pages).sort();
  if (built.length !== 6) fail(`${built.length} built pages (expected 6)`);
  if (entries.length !== 6) fail(`${entries.length} <url> entries (expected 6)`);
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
  const want = ['1.0', '1.0', '0.8', '0.8', '0.3', '0.3'];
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
  if (count(llm, /^- \[/gm) !== 8) fail(`${count(llm, /^- \[/gm)} link bullets (expected 8)`);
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

group('llms.txt: URLs (internal = the six sitemap pages, once each, in a built page; external = LinkedIn and GitHub of site.ts; one public email)', (fail) => {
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
  if (itU.join() !== [`${ORIGIN}/`, `${ORIGIN}/formazione/`, `${ORIGIN}/privacy/`].join()) fail(`Italian block URLs/order: ${itU.join(' ')}`);
  if (enU.join() !== [`${ORIGIN}/en/`, `${ORIGIN}/en/training/`, `${ORIGIN}/en/privacy/`].join()) fail(`English block URLs/order: ${enU.join(' ')}`);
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

group('llms.txt: both language blocks carry the same facts; spoken languages only on the Home line', (fail) => {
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
    [/assistenza e consulenza IT/, /IT support and consulting/],
    [/sviluppo software su misura/, /custom software development/],
    [/Informatica di base/, /Basic IT skills/],
    [/Sicurezza informatica di base/, /Cybersecurity basics/],
    [/AI base/, /AI basics/],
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
    if (nb !== 3 || nbe !== 3) fail(`each block must have 3 bullets (found ${nb} and ${nbe})`);
  }
  const itTraining = bullets(block('Pagine (italiano)'))[1] ?? '', enTraining = bullets(block('Pages (English)'))[1] ?? '';
  // Only the course-language clause may name a language on the Training lines; and exactly once per block.
  const strip = (l) => COURSE_LANGUAGE_CLAUSES.reduce((t, x) => t.replace(x, ''), l);
  if (/madrelingua|inglese|spagnolo|italiano/i.test(strip(itTraining))) fail('Italian Training line mentions a spoken language');
  if (/native|English|Spanish|Italian|professional|elementary/.test(strip(enTraining))) fail('English Training line mentions a spoken language');
  if (!itTraining.includes(COURSE_LANGUAGE_CLAUSES[0]) || !enTraining.includes(COURSE_LANGUAGE_CLAUSES[1])) fail('a Training line lacks the course-language clause');
  if (count(llm, /in inglese|in English/g) !== 2) fail(`expected the course-language clause once per block, found ${count(llm, /in inglese|in English/g)} "in inglese"/"in English"`);
  // names of services and programmes exist on the built pages of the same language
  const text = (u) => pages[u].html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  const onPage = (u, names) => names.forEach((n) => text(u).includes(n.toLowerCase()) || fail(`"${n}" not found on ${u}`));
  if (pages[`${ORIGIN}/`]) onPage(`${ORIGIN}/`, ['implementazione AI', 'assistenza e consulenza IT', 'sviluppo software su misura']);
  if (pages[`${ORIGIN}/en/`]) onPage(`${ORIGIN}/en/`, ['AI implementation', 'IT support and consulting', 'custom software development']);
  if (pages[`${ORIGIN}/formazione/`]) onPage(`${ORIGIN}/formazione/`, ['Informatica di base', 'Sicurezza informatica di base', 'AI base', 'AI avanzata']);
  // the reply time, the free first call and the three spoken-language levels of llms.txt also exist on the built Home
  const homeTokens = (url, tokens) => {
    if (!pages[url]) return;
    for (const t of tokens) text(url).includes(t.toLowerCase()) || fail(`llms.txt says "${t}" but it is not on ${url}`);
  };
  const levels = (re) => [...llm.matchAll(re)].map((m) => `${m[1]} ${m[2]}`);
  const itLevels = levels(/\b(italiano|inglese|spagnolo) \(([^)]+)\)/g), enLevels = levels(/\b(Italian|English|Spanish) \(([^)]+)\)/g);
  if (itLevels.length !== 3 || enLevels.length !== 3) fail(`expected 3 spoken-language levels per block (found ${itLevels.length} and ${enLevels.length})`);
  homeTokens(`${ORIGIN}/`, ['entro 24 ore lavorative', 'La prima chiamata è gratuita', 'Brescia', 'Lumezzane', 'solo saltuariamente', ...itLevels]);
  homeTokens(`${ORIGIN}/en/`, ['within 24 working hours', 'The first call is free', 'Brescia', 'Lumezzane', 'only occasionally', ...enLevels]);
  if (pages[`${ORIGIN}/en/training/`]) onPage(`${ORIGIN}/en/training/`, ['Basic IT skills', 'Cybersecurity basics', 'AI basics', 'Advanced AI']);
  // the course-language sentence is visible on each Formazione page, and every Course node says inLanguage "it"
  homeTokens(`${ORIGIN}/formazione/`, ['I corsi si tengono in italiano; in inglese su richiesta.']);
  homeTokens(`${ORIGIN}/en/training/`, ['Courses are taught in Italian; in English on request.']);
  for (const u of [`${ORIGIN}/formazione/`, `${ORIGIN}/en/training/`]) {
    if (!pages[u]) continue;
    const ld = pages[u].html.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const courses = (ld ? JSON.parse(ld)['@graph'] : []).filter((n) => n['@type'] === 'Course');
    if (courses.length !== 4 || courses.some((c) => c.inLanguage !== 'it')) fail(`${u}: expected 4 Course nodes, each with inLanguage "it" (found ${courses.map((c) => c.inLanguage).join(',')})`);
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

// ---- the six built pages: prices, certificates, the engineer title, placeholders (D-007, D-038, D-041, D-005) ------
// Same ideas as the greps of docs/testing.md, run on the markup of each page (style blocks excluded). The only
// allowance: the label of the maintainer's own third-party certifications on the two Home pages.
group('built pages: no price, no certificate wording, no "Ingegnere"/"Ing.", no placeholder (Home certifications label allowed)', (fail) => {
  const rules = [
    ['price', /€|\beuros?\b|prezz|\bprice|pricing/i],
    ['certificate', /attestat|certificat|certificazion|certified/i],
    ['engineer title', /ingegnere|\bing\./i],
    ['placeholder', /DA COMPILARE|ipotesi|lorem ipsum/i],
  ];
  const allowed = { [`${ORIGIN}/`]: ['Certificazioni principali'], [`${ORIGIN}/en/`]: ['Main certifications'] };
  for (const [url, p] of Object.entries(pages)) {
    let h = p.html.replace(/<style[\s\S]*?<\/style>/gi, ' ');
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

// Optional live mode: fetches the card and the six pages from a running server (astro preview, or the site once published).
if (baseArg === undefined) {
  console.log('skip live og-image.png and pages (no --base <url> given)');
} else {
  await groupAsync(`live ${baseArg}: og-image.png (200, image/png, no redirect, same bytes as dist/) and the six pages (200, no redirect)`, async (fail) => {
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
