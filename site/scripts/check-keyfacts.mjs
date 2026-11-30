// Key-facts assertion on the Privacy pair (task 010; Node port of the reviewed script of task 016, EN-G19).
// Node built-ins only; no dependency; read-only.
// Run after `npm run build`:  npm run check:keyfacts   (or: node scripts/check-keyfacts.mjs [site-root] [--dist <dir>])
// Each pair is a regular expression for the Italian Privacy page and one for the English one, matched on the text of <main>
// (tags stripped, entities decoded, whitespace collapsed). A pair counts as present only if BOTH match.
// The phrases are public text that stands on the two Privacy pages: this is a copy-coupled assertion. When the Privacy copy
// is changed with the maintainer's approval, the phrase changes in the same task (never loosen a pattern to make it pass).
// Prints "MISSING <it> | <en> | it <bool> en <bool>" per failure and "key facts: M/N present in both languages".
// Exit 0 if every pair is present; exit 1 otherwise and when the script cannot run (no dist/, no <main>).
import { distFromArgs, run, readText, mainOf, visibleText, printNotes } from './lib/dist.mjs';
import { join } from 'node:path';

const PAIRS = [
  [String.raw`12 mesi dall\'ultimo contatto`, String.raw`12 months from the last contact`],
  [String.raw`email che mi scrivi direttamente all\'indirizzo pubblico le conservo 12 mesi`, String.raw`emails you send directly to my public address for 12 months`],
  [String.raw`Le copie che Google conserva della casella seguono le sue regole`, String.raw`The copies that Google keeps of the mailbox follow its own rules`],
  [String.raw`organizzazione, solo se vuoi indicarla \(è facoltativa\)`, String.raw`organisation, only if you want to give it \(it is optional\)`],
  [String.raw`telefono, solo se vuoi indicarlo \(è facoltativo\)`, String.raw`phone, only if you want to give it \(it is optional\)`],
  [String.raw`Non comunico i tuoi dati a nessun altro`, String.raw`I do not disclose your data to anyone else`],
  [String.raw`salvo che diventino un incarico \(un lavoro che svolgo per te\)`, String.raw`unless they become an engagement \(work I do for you\)`],
  [String.raw`incarico, cioè un lavoro che svolgo per te`, String.raw`engagement, that is, work I do for you`],
  [String.raw`il motivo che rende lecito usare i tuoi dati`, String.raw`the reason that makes it lawful for me to use your data`],
  [String.raw`GDPR \(Regolamento generale sulla protezione dei dati\)`, String.raw`GDPR \(General Data Protection Regulation\)`],
  [String.raw`\(un honeypot\)`, String.raw`\(a honeypot\)`],
  [String.raw`copie complete del server in un dato momento`, String.raw`full copies of the server at a given moment`],
  [String.raw`\(i Paesi dell\'Unione di cui fa parte anche l\'Italia\)`, String.raw`\(the Union of countries that Italy belongs to\)`],
  [String.raw`Lumezzane \(BS\)`, String.raw`Lumezzane \(province of Brescia, Italy\)`],
  [String.raw`stats\.massimobergi\.io`, String.raw`stats\.massimobergi\.io`],
  [String.raw`al più tardi entro un mese`, String.raw`within one month at the latest`],
  [String.raw`Hostinger`, String.raw`Hostinger`],
  [String.raw`Gmail`, String.raw`Gmail`],
  [String.raw`Umami`, String.raw`Umami`],
  [String.raw`Garante per la protezione dei dati personali`, String.raw`Garante per la protezione dei dati personali`],
  [String.raw`non uso cookie`, String.raw`I do not use cookies`],
];
const py = (b) => (b ? 'True' : 'False');

run('check:keyfacts', () => {
  const dist = distFromArgs();
  const notes = new Set();
  const txt = (f) => {
    const path = join(dist, f);
    return visibleText(mainOf(readText(path), path), notes);
  };
  const it = txt('privacy/index.html'), en = txt('en/privacy/index.html');
  let bad = 0;
  for (const [a, b] of PAIRS) {
    const okIt = new RegExp(a).test(it), okEn = new RegExp(b).test(en);
    if (!(okIt && okEn)) { bad++; console.log('MISSING', a, '|', b, '| it', py(okIt), 'en', py(okEn)); }
  }
  printNotes(notes);
  console.log(`key facts: ${PAIRS.length - bad}/${PAIRS.length} present in both languages`);
  if (bad) process.exitCode = 1;
});
