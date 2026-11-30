// Shared helper of check-hreflang.mjs, check-parity.mjs and check-keyfacts.mjs (task 010).
// Node built-ins only; read-only; no network. check-seo.mjs does not use it.
// It holds: argument parsing, the walk over the built pages, the one-line "cannot run" exit,
// the <main> and text extraction, and the entity decoding that Python's html.unescape does
// for the entities that occur in the built pages (a closed table plus numeric entities).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';

// ---- "cannot run": one line, exit 1, never a stack trace -------------------------------------------------
export class CannotRun extends Error {}
export const cannotRun = (msg) => { throw new CannotRun(msg); };

// Runs `main`; any failure to run ends in one line on stderr and exit code 1 (the same code as a failed check).
export function run(name, main) {
  try {
    main();
  } catch (e) {
    console.error(`${name}: cannot run: ${e instanceof CannotRun ? e.message : `${e?.name ?? 'Error'}: ${e?.message ?? e}`}`);
    process.exitCode = 1;
  }
}

// Arguments: `[site-root] [--dist <dir>]` (also `--dist=<dir>`). Default site root = the folder above scripts/.
// The pages are read from <site-root>/dist, or from <dir> when --dist is given.
export function distFromArgs() {
  const a = process.argv.slice(2);
  let rootArg, distArg;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--dist') {
      distArg = a[++i];
      if (distArg === undefined || distArg === '' || distArg.startsWith('--')) cannotRun('--dist needs a directory');
    } else if (a[i].startsWith('--dist=')) {
      distArg = a[i].slice('--dist='.length);
      if (distArg === '') cannotRun('--dist needs a directory');
    } else if (a[i].startsWith('--')) cannotRun(`unknown option ${a[i]}`);
    else if (rootArg === undefined) rootArg = a[i];
    else cannotRun(`unexpected argument ${a[i]}`);
  }
  const scriptDir = dirname(resolve(process.argv[1]));
  const root = resolve(rootArg ?? join(scriptDir, '..'));
  const dist = distArg !== undefined ? resolve(distArg) : join(root, 'dist');
  if (!existsSync(dist) || !statSync(dist).isDirectory()) cannotRun(`${dist} is not a directory (run npm run build first)`);
  return dist;
}

// ---- reading files ---------------------------------------------------------------------------------------
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
export function readText(path) {
  let buf;
  try {
    buf = readFileSync(path);
  } catch {
    cannotRun(`cannot read ${path}`);
  }
  try {
    return decoder.decode(buf);
  } catch {
    cannotRun(`${path} is not valid UTF-8`);
  }
}

// Every file called index.html under dist, in any folder: [{ path: '/en/privacy/', file, html }] (not sorted).
export function readPages(dist) {
  const out = [];
  const walk = (dir) => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, d.name);
      if (d.isDirectory()) walk(p);
      else if (d.name === 'index.html') {
        const rel = relative(dist, p).split(sep).join('/');
        out.push({ path: `/${rel.slice(0, -'index.html'.length)}`, file: p, html: readText(p) });
      }
    }
  };
  walk(dist);
  if (!out.length) cannotRun(`no index.html found under ${dist}`);
  return out;
}

// ---- <main> and text -------------------------------------------------------------------------------------
export function mainOf(html, file) {
  const m = html.match(/<main[\s\S]*?<\/main>/);
  if (!m) cannotRun(`${file}: no <main> element`);
  return m[0];
}

// Python's \s on str: the characters for which str.isspace() is true (not JavaScript's \s: that one has U+FEFF
// and lacks U+001C-U+001F and U+0085).
export const WS_CLASS = '[\\t\\n\\v\\f\\r \\x1c-\\x1f\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]';
const WS_RUN = new RegExp(`${WS_CLASS}+`, 'g');

// Named entities: the ones found in the built pages and the common ones. Anything else is left as is.
const NAMED = new Map(Object.entries({
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', middot: '\u00b7', mdash: '\u2014', ndash: '\u2013',
  hellip: '\u2026', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c', laquo: '\u00ab', raquo: '\u00bb',
}));
// In the HTML5 table of Python these are also valid without the closing semicolon ("&amp").
const LEGACY = new Set(['amp', 'lt', 'gt', 'quot', 'nbsp', 'middot', 'laquo', 'raquo']);
// html._invalid_charrefs of Python (numeric entities 0x00, 0x0d and 0x80-0x9f).
const INVALID_CHARREFS = new Map([
  [0x00, '\ufffd'], [0x0d, '\r'], [0x80, '\u20ac'], [0x81, '\x81'], [0x82, '\u201a'], [0x83, '\u0192'], [0x84, '\u201e'],
  [0x85, '\u2026'], [0x86, '\u2020'], [0x87, '\u2021'], [0x88, '\u02c6'], [0x89, '\u2030'], [0x8a, '\u0160'],
  [0x8b, '\u2039'], [0x8c, '\u0152'], [0x8d, '\x8d'], [0x8e, '\u017d'], [0x8f, '\x8f'], [0x90, '\x90'], [0x91, '\u2018'],
  [0x92, '\u2019'], [0x93, '\u201c'], [0x94, '\u201d'], [0x95, '\u2022'], [0x96, '\u2013'], [0x97, '\u2014'],
  [0x98, '\u02dc'], [0x99, '\u2122'], [0x9a, '\u0161'], [0x9b, '\u203a'], [0x9c, '\u0153'], [0x9d, '\x9d'],
  [0x9e, '\u017e'], [0x9f, '\u0178'],
]);
// html._invalid_codepoints of Python: such a numeric entity decodes to the empty string.
function invalidCodepoint(n) {
  return (n >= 0x1 && n <= 0x8) || (n >= 0xe && n <= 0x1f) || (n >= 0x7f && n <= 0x9f) || (n >= 0xfdd0 && n <= 0xfdef)
    || n === 0xb || (n & 0xfffe) === 0xfffe;
}

const ENTITY = /&(#[0-9]+;?|#[xX][0-9a-fA-F]+;?|[^\t\n\f <&#;]{1,32};?)/gu;

// Same algorithm as html.unescape for the entities above. `notes` (a Set) collects "&name;" entities left as they are.
export function decodeEntities(s, notes) {
  if (!s.includes('&')) return s;
  return s.replace(ENTITY, (_, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const num = hex ? parseInt(body.slice(2).replace(/;+$/, ''), 16) : parseInt(body.slice(1).replace(/;+$/, ''), 10);
      if (INVALID_CHARREFS.has(num)) return INVALID_CHARREFS.get(num);
      if ((num >= 0xd800 && num <= 0xdfff) || num > 0x10ffff) return '\ufffd';
      if (invalidCodepoint(num)) return '';
      return String.fromCodePoint(num);
    }
    const key = (name) => (name.endsWith(';') ? NAMED.get(name.slice(0, -1)) : LEGACY.has(name) ? NAMED.get(name) : undefined);
    if (key(body) !== undefined) return key(body);
    const cp = Array.from(body);
    for (let x = cp.length - 1; x > 1; x--) {
      const head = cp.slice(0, x).join('');
      if (key(head) !== undefined) return key(head) + cp.slice(x).join('');
    }
    if (body.endsWith(';')) notes?.add(`&${body}`);
    return `&${body}`;
  });
}

// Tags stripped, entities decoded, whitespace runs collapsed to one space. Not trimmed (callers trim when the original does).
export const visibleText = (html, notes) => decodeEntities(html.replace(/<[^>]+>/g, ' '), notes).replace(WS_RUN, ' ');
export const trimSpace = (s) => s.replace(/^ +| +$/g, '');
export function printNotes(notes) {
  for (const n of [...notes].sort()) console.log(`note: entity ${n} not decoded`);
}

// ---- Python-style formatting of the values that appear in messages ---------------------------------------
export function pyStr(s) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (ch === '\\') out += '\\\\';
    else if (ch === q) out += `\\${q}`;
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else if (c < 0x20 || c === 0x7f) out += `\\x${c.toString(16).padStart(2, '0')}`;
    else out += ch;
  }
  return `${q}${out}${q}`;
}
export const pyList = (items) => `[${items.join(', ')}]`;
export const pyTuple = (items) => (items.length === 1 ? `(${items[0]},)` : `(${items.join(', ')})`);
// Python's default sort of str: by code point.
export const pyCompare = (a, b) => {
  const x = Array.from(a), y = Array.from(b);
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = x[i].codePointAt(0) - y[i].codePointAt(0);
    if (d) return d;
  }
  return x.length - y.length;
};
export const pySorted = (items) => [...items].sort(pyCompare);
