# 010 — The independent checks move into the repository (`site/scripts/`, Node, no dependency)
Status: ready-for-review
Type: ops
Depends on: 018 reviewed (018 is the last task that edits `site/scripts/check-seo.mjs`; 010 never edits that file, so the two cannot clash, but 010 takes its baseline of `site/package.json` and `site/scripts/` after 018 is reviewed)
Labels: ops, seo
Approved by maintainer: no copy involved (tooling); pipeline not part of this task

## Goal
Whoever runs the pre-publish checks (an agent today, the GitHub Actions pipeline of AD-005 tomorrow) can run **one command, `npm run check:all`**, and get the same verdicts that today come from Python scripts that live only in the session scratchpad: hreflang reciprocity (plus the language-switcher and footer-link checks), Italian/English structure parity with the digit multiset, and the key-facts assertion of the Privacy pair. Nothing a visitor sees changes: `site/dist/` stays byte-identical.

## Scope
Languages: it and en (the checks read all six built pages: `/`, `/formazione/`, `/privacy/`, `/en/`, `/en/training/`, `/en/privacy/`; D-002, D-012).
Touched, and nothing else:
- New `site/scripts/check-hreflang.mjs`, `site/scripts/check-parity.mjs`, `site/scripts/check-keyfacts.mjs` and one small shared helper `site/scripts/lib/dist.mjs` (P2).
- `site/package.json`: only the `scripts` object gets four new entries (P5). `dependencies`, `devDependencies`, `engines`, `name`, `version`, `type` unchanged. `site/package-lock.json` unchanged.
- This task file (Reports).
Not touched by the Implementer: `site/scripts/check-seo.mjs`, `site/src/`, `site/public/`, `astro.config.mjs`, `vat.mjs`, `docs/` (the `docs/testing.md` and `AGENTS.md` additions are **proposed below** for the orchestrator or maintainer), `specs.md`, `.github/` (AD-005: only the maintainer changes workflows), the VPS, anything outside `site/scripts/`, `site/package.json` and `tasks/`.

### Sources to port (read-only; `SCRATCH` = `/tmp/claude-1000/-home-bergimax-Projects-myVPS/a81290dd-6410-486b-8662-d295c48630bd/scratchpad`)
Latest version of each, found by the Planner:
| Concern | Source of truth (latest) | Older / not ported |
|---|---|---|
| hreflang reciprocity, switcher link, footer Privacy link, empty allow-list | `SCRATCH/s008/recip008.py` | `s007/recip007.py` (allow-list `/privacy/`; superseded) |
| structure parity and digit multiset, the three pairs | `SCRATCH/s011/parity011.py` (exit code, 13 tags, skeleton, heading levels, digits, mailto count) | `s007/parity007.py` (hard-coded path, **never exits non-zero**, so it is not a gate; its extra prints are informational, see P7) |
| extra Privacy-pair checks (per-section counts, `<time datetime>`, Garante link, mailto list) | `SCRATCH/s008/parity008.py` (exit code) | none |
| key-facts assertion, Privacy pair (EN-G19), 21 pairs | `SCRATCH/s011/keyfacts016.py` | none (there is no script in `s016`; `s004` does not exist and `s019` holds no such script) |
The Python files stay where they are (P10) as the reference for the equivalence proof; the Implementer does not copy them into the repository and does not delete them.

## Facts used
None from `build/facts.md`: no public copy is written and no page changes. The key-facts script repeats 21 pairs of phrases that already stand on the two Privacy pages; they are copied verbatim from `keyfacts016.py`, not invented (P8). The origin `https://massimobergi.io` and the six URLs of D-012 are public and are already hard-coded the same way in `check-seo.mjs`.

## Missing facts
None needed. (Reminder, not for this task: the Privacy text describes a form, Umami and logs that are not live yet; gates G1-G6/EN-G16 of R-003/R-008 are about publishing, not about these checks. If the Privacy copy changes legitimately before publishing, the 21 phrases move with it, see Risks.)

## Why Node and not Python (decision P1, reasons)
1. The CI runner of AD-005 has Node (the project is `"type": "module"`, Node 22.23.5) and nothing else is required; a Python step would add a toolchain to install, pin and keep patched, and the repository has no Python and no `requirements` file (the rule "no extra dependency" would be broken in spirit even if `python3` happens to be on the runner).
2. `check-seo.mjs` already sets the style: Node built-ins only, one line per check, exit 1 on failure, `[site-root]` argument. Three more scripts of the same shape are easier to maintain than a second language.
3. `npm run check:all` can then be a plain chain of `npm run` steps with no shell wrapper.
Cost, stated: a port can drift from the originals (JavaScript regexes are not Python regexes, Node has no `html.unescape`, `\d` and `\s` differ on Unicode). That risk is the reason for the equivalence proof of criteria 12 and 13; it is not optional.

## Behaviour required (so the port is not a rewrite of the idea)
Common to the three scripts:
- Usage `node scripts/check-<name>.mjs [site-root] [--dist <dir>]`. Default root = the folder above `scripts/` (as `check-seo.mjs`), pages read from `<root>/dist`. `--dist <dir>` reads a bare dist directory instead (needed to run the Python originals and the Node ports on the same input). Run from any working directory.
- Node built-ins only (`node:fs`, `node:path`, `node:url`); read-only; no network, no subprocess, no write to `dist/`.
- Exit 0 only if every check passes; **exit 1 on any failure and when the script cannot run** (missing `dist/`, a page without `<main>`, `<html lang>` or `<footer>`: one line naming the file, no stack trace; the Python originals crash with a traceback, which is also exit 1 but unreadable). Exit 2 is not used, so the pipeline needs one rule only.
- Messages that name a cause keep the Python wording (so the output can be compared, criterion 12), prefixed `ERROR ` for reciprocity and `MISSING ` for key facts as today.
- Header comment like `check-seo.mjs`: what it checks, usage, exit codes.
- HTML is read with the same regular expressions as the originals (the markup is generated, `<meta>` and `<link>` print without a closing slash). The port reproduces: `<main>...</main>` extraction (lazy, dot-all), tag-stripping then entity decoding then whitespace collapsing, `\d+` over the text, the element-and-class skeleton regex. Entity decoding is a small closed table (numeric entities, plus the named ones found in `site/dist` and the common ones: `amp lt gt quot apos nbsp middot mdash ndash hellip rsquo lsquo rdquo ldquo laquo raquo`); an entity outside the table is left as is, exactly as `html.unescape` leaves unknown ones, and the script prints one `note: entity &x; not decoded` line (the real pages hold `&#39;` many times, so a missing decoder would change the digit multiset: `39` on both sides, and every apostrophe in the key facts). Digits are matched with `\p{Nd}+` and the `u` flag (Python's `\d` is Unicode).

`check-hreflang.mjs` (port of `recip008.py`, same checks, then two additions that make the stated rule exact):
- Same: per page the alternates of `<link rel="alternate" hreflang href>`, canonical = origin + path, no duplicate language, absolute `https` on the origin with a trailing slash, a self-referencing alternate, `x-default` present and pointing to a built Italian page (the `it` alternate of that page equals it), every alternate target built and listing the page back, every pair has the same alternate set on both pages, no `en` alternate = error (**empty allow-list**: the constant exists, is empty, and the final line says `pairs OK: N; pending: []; errors: M`), exactly one `<nav class="lang-switch">` with exactly one link whose `href` and `hreflang` equal the other-language alternate and one `<span aria-current="true" lang=...>` equal to the page language, the footer Privacy link equal to `/privacy/` (it) or `/en/privacy/` (en), pointing to a built page of the same language.
- Added (P6): (a) the set of built pages must be exactly the six URLs of D-012 and the pairs exactly `/` with `/en/`, `/formazione/` with `/en/training/`, `/privacy/` with `/en/privacy/` (an extra consistent pair is an error: the Python original passes it; a deleted pair already fails in Python through the footer link and the alternates, and must keep failing); (b) every page carries exactly the three alternates `it`, `en`, `x-default`, and `x-default` equals the Italian URL of its pair. Both are asserted from constants written out in the script (independent reference, like the pairs of `check-seo.mjs`).

`check-parity.mjs` (port of `parity011.py`, plus the Privacy-pair extras of `parity008.py`, P7): for the three pairs `/`-`/en/`, `/formazione/`-`/en/training/`, `/privacy/`-`/en/privacy/`, on the text of `<main>`: counts of `h1 h2 h3 section ol ul li p a dl dt dd time` equal; element-and-class skeleton identical; heading-level sequence identical; digit multiset of the visible text identical (differences printed as in the original); number of `mailto:` links equal. For the Privacy pair only: the list of `mailto:` hrefs equal, the Garante link `<a href="https://www.garanteprivacy.it" rel="noopener">` exactly once per page, per `policy-section` the counts of `p ul li h3 a time` equal and the number of sections equal, the `<time datetime>` value equal. Last line `TOTAL differences: N`, exit 1 if N > 0.

`check-keyfacts.mjs` (port of `keyfacts016.py`): the 21 pairs of regular expressions, the first matched on the Italian Privacy `<main>` text and the second on the English one; a pair counts as present only if **both** match; each failure prints `MISSING <it> | <en> | it <bool> en <bool>`; last line `key facts: M/21 present in both languages`; exit 1 if any is missing. The number 21 is asserted from the length of the list, not typed twice.

## Acceptance criteria
Paths relative to the repository root; `BASE` = `SCRATCH/s010/base/` (outside the repository); `site/` is the project. There is no git in this working copy. Python is used **only** in the scratchpad (comparison harness and mutation maker), never inside the repository; run it as `python3 -I`.

Baseline and files
1. **Baseline before editing, after 018 is reviewed.** Copy `site/dist/`, `site/scripts/`, `site/package.json`, `site/package-lock.json` to `BASE` and the four Python originals to `BASE/originals/`; write `BASE/dist.sha256` with `cd site && find dist -type f -print0 | sort -z | xargs -0 sha256sum > BASE/dist.sha256`; record `node -v` (expect 22.23.5), `find site/dist -type f | wc -l`, and the output and exit code of `npm run check:seo` (its group count is recorded, not assumed). Run the Python originals on `site/dist` (`recip008.py`, `parity011.py`, `parity008.py`, `keyfacts016.py`) and record exit codes: all four must be 0. **If any original exits non-zero on the real build, stop and report (see Risks: copy drift); do not edit a phrase or weaken a check to make it pass.**
2. **Only the expected files change.** `diff -rq BASE/scripts site/scripts` lists exactly `Only in site/scripts: check-hreflang.mjs`, `check-keyfacts.mjs`, `check-parity.mjs` and `lib`; `cmp BASE/scripts/check-seo.mjs site/scripts/check-seo.mjs` prints nothing (not refactored). `find site -name '*.py' -not -path '*/node_modules/*'` prints nothing. Nothing else under `site/` differs from the baseline and nothing outside `site/scripts/`, `site/package.json` and `tasks/` was edited (the Implementer lists the files it wrote; `docs/`, `specs.md`, `AGENTS.md`, `.github/` untouched).
3. **`package.json`: scripts only.** `diff BASE/package.json site/package.json` shows only added lines inside the `"scripts"` object (and the comma after the previous last entry): exactly `check:hreflang`, `check:parity`, `check:keyfacts` and `check:all` with the values of P5; the existing six scripts (`dev build preview check check:seo` and their values) are unchanged. `cmp BASE/package-lock.json site/package-lock.json` prints nothing. `diff <(grep -A4 '"dependencies"' BASE/package.json) <(grep -A4 '"dependencies"' site/package.json)` prints nothing, and the same for `devDependencies`. No `npm install`, `npm ci` or `npm update` was run in `site/` by the Implementer (a fresh `npm ci` in a scratch copy is allowed and must leave the lock byte-identical). `site/node_modules` is not part of the change.
4. **No dependency, read-only, no network.** `grep -nE "^\s*(import|export)\b.*from|require\(" site/scripts/check-hreflang.mjs site/scripts/check-parity.mjs site/scripts/check-keyfacts.mjs site/scripts/lib/*.mjs` shows only `node:` specifiers and the relative `./lib/dist.mjs`; `grep -nE "writeFile|appendFile|mkdir|rmSync|unlink|rename|copyFile|createWriteStream|child_process|execSync|spawn|fetch\(|https?\.request" <the same files>` prints nothing. `node --check` passes on each file; they run with the plain `node` of 22.23.5, no `--experimental-*` flag.
5. **`dist/` and the lock are untouched.** After all work (a rebuild is not required; if one is run, use `env -u PUBLIC_VAT_NUMBER npm run build`), `cd site && find dist -type f -print0 | sort -z | xargs -0 sha256sum | diff - BASE/dist.sha256` prints nothing: `dist/` is byte-identical, same file count.

The real build
6. **Each script passes on the real build.** `cd site && npm run check:hreflang; echo $?`, `npm run check:parity; echo $?`, `npm run check:keyfacts; echo $?` print the results below and `0`:
   - hreflang: `pairs OK: 3; pending: []; errors: 0`, the six pages named, the switcher and footer checks counted for 6 pages;
   - parity: three lines `... vs ...: OK` and `TOTAL differences: 0`;
   - key facts: `key facts: 21/21 present in both languages`.
7. **`npm run check:all` is the single pre-publish command.** `cd site && npm run check:all; echo $?` exits 0 on the real build and runs, in this order and stopping at the first failure: `npm run check` (Astro, 0/0/0), `npm run check:seo`, `npm run check:hreflang`, `npm run check:parity`, `npm run check:keyfacts`. The output shows each step's name (npm prints it). In a scratch copy of `site/` with `node_modules` linked and one broken page in `dist/` (for example R2), `npm run check:all` exits non-zero at `check:hreflang` (or earlier if `check:seo` also catches it) and does not run the steps after the failing one. On a missing `dist/` the chain exits non-zero at the first script that needs `dist/`, with the one-line message of the Behaviour section. `check:all` does not build, and does not run html-validate, xmllint, Lighthouse, the greps or any live check: the proposed `docs/testing.md` text (below) says so.
8. **A script that cannot run says why, in one line.** In scratch copies: no `dist/`; a page without `<main>` (parity, keyfacts); a page without `<html lang>` and a page without `<footer>` (hreflang); `--dist` given with no value. Each exits 1 with a one-line message naming the file or the cause, never a JavaScript stack trace (`node scripts/check-X.mjs <copy> 2>&1 | grep -c '    at '` prints 0).

Equivalence and failure on broken copies
Build the copies in `SCRATCH/s010/bad/` from a copy of `site/dist` with a maker script outside the repository (`SCRATCH/s010/tools/mkbad010.py`, source pasted in the report); each copy is a full site root with `dist/` inside, so that both `node scripts/check-X.mjs <copy>` and the Python originals (`python3 -I recip008.py <copy>/dist`) can read it. Controls `R0`, `P0`, `K0` = unmodified copy: exit 0 for all.
9. **hreflang reciprocity: at least these 11 broken copies each exit 1** (`node scripts/check-hreflang.mjs <copy>`; the cause is in the first `ERROR` lines, pasted):
   - R1 the `en` alternate removed from `/formazione/` (head);
   - R2 `x-default` of `/en/privacy/` set to the English URL `https://massimobergi.io/en/privacy/`;
   - R3 `x-default` removed from `/privacy/`;
   - R4 the switcher link of `/en/` pointing to `/formazione/` instead of `/` (missing or wrong switcher link);
   - R5 the whole `<nav class="lang-switch">` removed from `/en/training/`;
   - R6 the footer Privacy link of `/en/` changed to `/privacy/` (crosses language);
   - R7 `canonical` of `/en/` set to the Italian URL;
   - R8 the `en` alternate of `/` made relative (`/en/`);
   - R9 the `en` alternate of `/privacy/` pointing to `/en/training/` (not reciprocal, wrong target);
   - R10 both Privacy pages deleted (`privacy/` and `en/privacy/`): Python also exits 1 (footer Privacy link points to nothing, alternates without a built page); Node must exit 1 as well, with the same `ERROR` lines;
   - R11 a fourth consistent pair added (copy `privacy/` and `en/privacy/` to `notes/` and `en/notes/` with their alternates, canonicals and switcher rewritten): **Python exits 0 (`pairs OK: 4`), Node must exit 1** (P6a);
   - R12 an extra alternate `hreflang="de"` on `/` pointing to `/en/` (Python fails it on the alternate-set check; Node also must, which shows P6b does not hide a mirror case).
10. **Parity: at least these 10 broken copies each exit 1** (`node scripts/check-parity.mjs <copy>`; the named check is in the output):
   - P1 one digit changed on one language only (`12` -> `13` in the English Privacy text);
   - P2 a paragraph (`<p>...</p>`) removed from `/en/` `<main>`;
   - P3 a list item removed from `/formazione/`;
   - P4 one `<h2>` turned into `<h3>` on `/en/training/` (heading levels and skeleton);
   - P5 a whole `<section>` removed from `/privacy/`;
   - P6 an extra `<a href="...">` added in `/en/` `<main>`;
   - P7 a class renamed on one element of `/en/privacy/` (skeleton only: counts and digits stay equal);
   - P8 the `mailto:` link removed from `/en/`;
   - P9 the Garante link removed from `/en/privacy/` (extra of `parity008`: `parity011` passes, `parity008` fails);
   - P10 `<time datetime="2026-11-29">` changed on the English Privacy page only (extra of `parity008`).
   Control P11 (expected exit **0** on both Python and Node, to show the script does not over-reach): a digit moved, that is removed from one paragraph and added to another paragraph of the same page (digit multiset and counts equal).
11. **Key facts: at least these 7 broken copies each exit 1** (`node scripts/check-keyfacts.mjs <copy>`; each prints the `MISSING` line of its pair):
   - K1 English `12 months from the last contact` changed to `6 months from the last contact`;
   - K2 Italian `12 mesi dall'ultimo contatto` changed (the apostrophe is written `&#39;` in the page: this proves entity decoding);
   - K3 English sentence `I do not disclose your data to anyone else` removed;
   - K4 English `I do not use cookies` removed;
   - K5 `Hostinger` removed from the English page only;
   - K6 `Garante per la protezione dei dati personali` removed from the Italian page only;
   - K7 English place line changed to the old `Lumezzane (BS)` (D-043 requires `Lumezzane (province of Brescia, Italy)` on the English page).
   Control K8 (expected exit **0** on Python and Node, for both `check-keyfacts` and `check-parity`): `&#39;` replaced by `&apos;` everywhere in both Privacy pages (entity decoding gives the same text).
12. **Results identical to the Python originals, proved by a harness.** `SCRATCH/s010/tools/equiv.sh` (source in the report) runs, for every input of criteria 6 and 9 to 11 **and** for a sweep of at least 40 further automatic single-edit copies (random edits of one `<link>`, one number, one tag or one phrase in a random built page, fixed seed, seed and edit list recorded), the Python original and the Node script on the same `dist`, and compares: (a) exit status zero/non-zero; (b) for reciprocity the sorted `ERROR` lines and the final `pairs OK ...` line; (c) for parity the `DIFF` lines and `TOTAL differences`, using `parity011.py` for the three pairs and `parity008.py` for the Privacy extras; (d) for key facts the sorted `MISSING` lines and the final count line. The report pastes the table input x (python exit, node exit, equal yes/no) and the result: **zero unexplained differences**. The only allowed difference is the copy R11 (Python 0 with `pairs OK: 4`, Node 1, by design P6a) and any copy where the Node script stops early with its one-line "cannot run" message while Python crashes with a traceback (both exit 1, message sets not compared). Every other pair of results must be equal.
13. **Decoding and Unicode proof.** The Implementer lists the entities that occur in `site/dist` (`grep -rhoE '&#?[a-zA-Z0-9]+;' site/dist --include=index.html | sort | uniq -c`) and runs, outside the repository, Python (`python3 -I -c "import html; ..."`) and the Node decoder over the same list and over the table of P9; the outputs are identical for every entity found. One more check on a text with a non-ASCII digit and a non-breaking space shows the same digit multiset and the same whitespace collapsing in Python and Node.

Reciprocity script content
14. **Empty allow-list, exact pairs, exact alternates.** `grep -n "ALLOW" site/scripts/check-hreflang.mjs` shows the constant empty (or no constant at all); the six URLs and the three pairs of D-012 are written out in the script; the final line of the real run is `pairs OK: 3; pending: []; errors: 0`. A copy where one page has four alternates (R12) or only two (R1, R3) fails.
15. **The switcher and the footer are checked, and `check-seo.mjs` is not duplicated.** R4, R5 and R6 fail only because of these checks (the Implementer shows that the same copies pass `npm run check:seo`, which is why they are needed). `check-seo.mjs` is cmp-identical to the baseline.

Standing rules (every task)
16. **No private value, no copy, no title, no price.** The new files hold no tax identifier, PEC, phone, street address, email or credential: `grep -nE '\+39|tel:|@gmail|@pec|\b[0-9]{11}\b|ciao@|\bvia [A-Z]' site/scripts/check-hreflang.mjs site/scripts/check-parity.mjs site/scripts/check-keyfacts.mjs site/scripts/lib/dist.mjs` prints nothing. `grep -niE 'ingegnere|\bing\.|prezz|\bprice|€|DA COMPILARE|ipotesi' <the same four files>` prints nothing (the key-facts phrases contain none of them). The origin and `stats.massimobergi.io` are the only host names. `dist/` is unchanged (criterion 5), so both languages stay present with `it`, `en` and `x-default` on all six pages: the three scripts prove it on the real build (criterion 6) and `check:seo` still passes.
17. **Checks of `docs/testing.md`.** The Tester runs the content greps of `docs/testing.md` on `site/dist` (forbidden title, prices, placeholders: no output), `xmllint --noout site/dist/sitemap.xml` and the hreflang row through `npm run check:hreflang`; the other rows are unchanged because `dist/` is byte-identical (statement, with the criterion 5 hash diff as proof).
18. **Reports present** (below). The Implementer pastes: the exact `scripts` entries added, the three outputs of criterion 6, the `npm run check:all` output, the baseline Python outputs, the table of criterion 12, the entity list of criterion 13, the sources of `mkbad010.py` and `equiv.sh`, and the deviations.

## Provisional decisions (D-040: implemented as recommended, put to the maintainer in the end check; none is `blocked`, nothing conflicts with a Decided row)
| ID | Decision | Recommendation (implemented) | Alternative | Risk |
|---|---|---|---|---|
| P1 | Language of the checks | Rewrite in Node (`.mjs`, built-ins only), same style as `check-seo.mjs` | Keep Python and run it in CI (`actions/setup-python`, pinned); or ship both | Port drift (regexes, entities, Unicode): mitigated by criteria 12 and 13. Keeping Python adds a second runtime to the pipeline and to the maintainer's machine |
| P2 | File layout | Three standalone-entry scripts plus one shared helper `site/scripts/lib/dist.mjs` (argument parsing, page walk, `<main>` and text extraction, entity decoding, the one-line "cannot run" exit). `check-seo.mjs` is **not** refactored to use it | Three fully standalone files (about 25 duplicated lines, closer to `check-seo.mjs`); or a single `check-site.mjs` with groups | A shared helper is one more file a future edit can break for all three: the harness of criterion 12 is rerun on any change of it |
| P3 | Input | `[site-root] [--dist <dir>]`, default the folder above `scripts/` | Only `[site-root]` | `--dist` exists so the Python originals and the ports read the same directory |
| P4 | Output and exit codes | Exit 0 pass, exit 1 failure or cannot-run; one line per check on stdout, causes in the Python wording | A summary-only mode or JSON for CI annotations | Two failure codes would complicate the pipeline rule; JSON is later work |
| P5 | npm entries (names and values) | `"check:hreflang": "node scripts/check-hreflang.mjs"`, `"check:parity": "node scripts/check-parity.mjs"`, `"check:keyfacts": "node scripts/check-keyfacts.mjs"`, `"check:all": "npm run check && npm run check:seo && npm run check:hreflang && npm run check:parity && npm run check:keyfacts"` (fail-fast; `npm run` behaves the same on the Linux runner and on the maintainer's machine) | A runner script `check-all.mjs` that runs every step and reports all failures at the end (better diagnosis, one more file and a subprocess); or key facts folded into `check:parity` | Fail-fast shows one broken check at a time; acceptable because each step is fast and the pipeline stops anyway |
| P6 | Two additions to the reciprocity check | (a) exactly the six URLs and three pairs of D-012; (b) exactly the alternates `it`, `en`, `x-default`. Both stricter than the original, both proved (R11, R12) | Port the original exactly and nothing more | A future page (Casi, per-programme pages; D-011 says "a later step") must update the constants in the same task, which is the point: a new page cannot ship unpaired |
| P7 | Parity scope | `parity011` for the three pairs plus the Privacy-pair extras of `parity008` (never weaken a check, `docs/testing.md`). `parity007` is not ported: it never exits non-zero and has a hard-coded path; its prints (id mapping, `<dd><ul>` counts, FAQ count) are covered by the `li`, `dd` and skeleton checks | Port the three prints of `parity007` as hard checks (new, stricter, and they would need an id naming rule between languages that no decision defines) | An id mismatch between languages that keeps counts and skeleton is not caught; the link and anchor check of `docs/testing.md` catches broken anchors |
| P8 | Key-facts phrases | The 21 pairs stay verbatim in the script (public text already on the site, not private) and are a **copy-coupled assertion**: an approved change to the Privacy copy updates the phrase in the same task | Derive the phrases from `site/src/content/*/privacy.ts` (circular: the check would follow any edit and prove nothing) | A legitimate rewording breaks `check:all` until the phrase is updated; that is the intended re-sync (EN-G14, EN-G19) |
| P9 | Entity decoding | Closed table plus numeric entities; unknown entities left as is with a `note:` line, as Python does | Regex-strip entities (wrong: changes digit multisets) | A new named entity on a page not in the table is left undecoded in Node and decoded in Python: the `note:` line shows it and criterion 13 is rerun |
| P10 | The Python originals | Stay in the scratchpad as the reference (copied to `BASE/originals/`), not committed, not deleted by this task | Commit them under `site/scripts/legacy/` (violates "no Python in the repository") | The scratchpad can be cleaned: if it is lost the equivalence proof cannot be repeated, only the broken-copy criteria |
| P11 | Scope of `check:all` | `check` + `check:seo` + the three new checks; no build, no html-validate, no xmllint, no Lighthouse, no greps, no live checks | Add the greps of `docs/testing.md` and `xmllint` as `node:child_process` steps | Documented as "not everything of `docs/testing.md`": the other rows still need tools outside the repository (html-validate, Lighthouse, xmllint) and stay manual or become pipeline steps later (maintainer, AD-005) |

## Proposed additions to `docs/testing.md` and `AGENTS.md` (for the orchestrator or maintainer to apply after the Reviewer's APPROVE; the Implementer does **not** edit `docs/` or `AGENTS.md`)
1. `docs/testing.md`, new section after the table:
   > ## Pre-publish command (run in `site/`)
   > ```bash
   > npm run build
   > npm run check:all
   > ```
   > `check:all` runs, in order and stopping at the first failure: `astro check` (types, 0 errors), `check:seo` (sitemap, robots, llms.txt, favicons, Open Graph card, structured data, page-level content rules), `check:hreflang` (hreflang `it`/`en`/`x-default`, reciprocal on all six pages, the language-switcher link and the footer Privacy link), `check:parity` (Italian and English pages have the same structure and the same numbers; extra checks on the Privacy pair) and `check:keyfacts` (the key facts of the Privacy policy are present in both languages). It reads `dist/`, so build first. It does **not** replace the other rows of the table (links and anchors, HTML validity, Lighthouse, JSON-LD validation, the content greps, `xmllint`, the live checks): run those as before.
2. `docs/testing.md`, table: the hreflang row gets `npm run check:hreflang` (the `curl` command stays for the live site); the sitemap row gets `npm run check:seo` (the table does not mention it today).
3. `AGENTS.md`, Commands table: one row "Run all the scripted pre-publish checks (after a build, in `site/`) | `npm run check:all`".
4. `docs/deployment.md` and the pipeline task (AD-005, the maintainer's): the workflow runs `npm ci`, `npm run build`, `npm run check:all` before the approval step; a failing step blocks the deploy.

## Needs maintainer approval
- No public copy and no page change. The tooling choices P1 to P11 are provisional and listed for the end check (D-040); the maintainer can reject P1 (Python in CI) at no cost to the visitor.
- The `docs/testing.md` / `AGENTS.md` wording above: the orchestrator applies it after the Reviewer's APPROVE (docs are not edited by the Implementer).
- **Publishing and the pipeline are not part of this task** (AD-005: only the maintainer changes workflows, secrets and the deploy user). Nothing here is `blocked`: no private data, DNS, firewall, SSH, secret or destructive action is involved.

## Out of scope
The GitHub Actions workflow and the deploy user; any change to a page, copy, content file, template, CSS, sitemap, `robots.txt`, `llms.txt` or `dist/`; refactoring or extending `check-seo.mjs`; html-validate, Lighthouse and `xmllint` inside `npm` scripts; link and anchor checking; a live `--base` mode for the new scripts; installing anything (dependency, global tool, system package); committing the Python originals; editing `docs/`, `specs.md` or `AGENTS.md`; `.github/`.

## Risks
- **Copy drift.** The Python originals were last run around 018/019; 019 changed copy (GDPR wording and others). If `keyfacts016.py` or `parity008.py` already fail on the current `dist/`, a phrase moved legitimately: stop and report to the orchestrator; the phrase is updated only if the page change is an approved decision (R-009/019), listed in the report, never by loosening a pattern.
- **Regex dialects.** JavaScript and Python differ on `\d`, `\s`, lazy quantifiers with dot-all and on capturing groups in `findall`: the port uses `\p{Nd}`, `[\s\S]` and explicit group handling, and the equivalence harness (criterion 12) is the evidence. A reviewer can read each regex pair side by side.
- **Stricter than the original (P6).** The two additions make the script fail where Python passes on an extra pair. That is intended; if a page pair is added later (D-011 "a later step"), the constants change in that task.
- **Fail-fast `check:all`.** One failing step hides the next ones until it is fixed.
- **Scratchpad is volatile.** The sources of the harness and of the maker are pasted in the report so the work can be redone.
- **No git in this working copy.** Baseline copies in `BASE` are the only way to show what changed; the Implementer keeps them for the Tester.

## Reports
(Filled by later agents. Each entry: role, date, what was checked, with which command, result.)
- Implementer (2026-11-30, Sonnet 5.5): **done, Status review.**
  Files written (nothing else under `site/` or the repository changed): `site/scripts/check-hreflang.mjs`, `site/scripts/check-parity.mjs`, `site/scripts/check-keyfacts.mjs`, `site/scripts/lib/dist.mjs`; `site/package.json` (only the four new entries in `scripts`); this task file. No `npm install`/`npm ci`, no `docs/`, `AGENTS.md`, `specs.md`, `.github/`, page or content edit; `check-seo.mjs` untouched; nothing published, nothing on the VPS. All scratch work is in `SCRATCH/s010/` (`base/` = baseline, `bad/` = broken copies, `tools/`, `out/`, `equiv.out`, `decoding.out`, `checkall.out`).

  **1. Baseline (before editing).** `site/dist/`, `site/scripts/`, `package.json`, `package-lock.json` copied to `SCRATCH/s010/base/`, the four originals to `base/originals/`, `base/dist.sha256` written (14 files). `node -v` = v22.23.5. `npm run check:seo` baseline: exit 0, "check:seo passed: 16 check groups". The four Python originals on the real `dist/` (all exit 0, no copy drift, nothing weakened): `recip008.py` -> `pairs OK: 3; pending: []; errors: 0` / `result: all pages paired`; `parity011.py` -> three `OK` lines, `TOTAL differences: 0`; `parity008.py` -> `TOTAL differences: 0`; `keyfacts016.py` -> `key facts: 21/21 present in both languages`.

  **2. The `scripts` entries added** (the only change of `package.json`; `diff` against the baseline shows just these lines and the comma after `check:seo`; dependencies, devDependencies, name, version, type, lock: identical, `cmp` silent):
  ```json
      "check:hreflang": "node scripts/check-hreflang.mjs",
      "check:parity": "node scripts/check-parity.mjs",
      "check:keyfacts": "node scripts/check-keyfacts.mjs",
      "check:all": "npm run check && npm run check:seo && npm run check:hreflang && npm run check:parity && npm run check:keyfacts"
  ```

  **3. Criterion 6 and 7 on the real build** (run with `env -u PUBLIC_VAT_NUMBER` for the build; `dist/` rebuilt: `find dist -type f -print0 | sort -z | xargs -0 sha256sum | diff - base/dist.sha256` prints nothing, 14 files, byte-identical; `package-lock.json` and `check-seo.mjs` `cmp`-identical):
  - `npm run check:hreflang` (exit 0): `switcher + footer checks done for 6 pages`, `/ <-> /en/: OK`, `/en/privacy/ <-> /privacy/: OK`, `/en/training/ <-> /formazione/: OK`, `pairs OK: 3; pending: []; errors: 0`, `result: all pages paired`. Byte-identical to the output of `recip008.py` on the same `dist/`.
  - `npm run check:parity` (exit 0): `index.html vs en/index.html: OK  (digits {'10': 1, ... '8': 4})`, `formazione/index.html vs en/training/index.html: OK ...`, `privacy/index.html vs en/privacy/index.html: OK  (digits {'12': 3, '2026': 1, '29': 1})`, `TOTAL differences: 0`. The three pair lines are identical to those of `parity011.py`.
  - `npm run check:keyfacts` (exit 0): `key facts: 21/21 present in both languages`.
  - `npm run check:all` (exit 0): `astro check` (46 files, 0 errors, 0 warnings, 0 hints), `check:seo passed: 16 check groups`, then the three lines above; npm prints each step name. The first run of `astro check` gave 1 hint (unused parameter in `lib/dist.mjs`); fixed, now 0/0/0.
  - Broken copies in a scratch copy of `site/` (node_modules linked, `check-seo` needs `src/`): R2 -> stops at `check:seo` (FAIL sitemap alternates), nothing after runs, exit 1; R4 (switcher; `check:seo` passes) -> stops at `check:hreflang` with the switcher ERROR, `parity` and `keyfacts` not run, exit 1; P1 -> stops at `check:parity` (`TOTAL differences: 1`), exit 1; K3 -> stops at `check:keyfacts` (`20/21`), exit 1; no `dist/` -> exit 1 at `check:seo` (the first script that needs `dist/`; its own existing message). `check:all` does not build and does not run html-validate, xmllint, Lighthouse, greps or live checks.

  **4. Criterion 8 (cannot run, one line, exit 1, 0 stack frames, 0 stdout on the early failures):** no `dist/` (all three scripts: `check:X: cannot run: <path>/dist is not a directory (run npm run build first)`); page without `<main>` (`parity`, `keyfacts`: `...privacy/index.html: no <main> element`); page without `<html lang>` (`check:hreflang: cannot run: .../en/index.html: no <html lang="..."> attribute`); page without `<footer>` (`... no <footer> element`); `--dist` without a value or twice (`--dist needs a directory`); unknown option; extra argument; a missing built page (`cannot read <path>`). `parity` reads all six pages before printing, so nothing partial is printed. Run from `/` the default root still works.

  **5. Broken copies (criteria 9 to 11), outputs of the Node scripts, all as required.** Copies made by `tools/mkbad010.py` (source below). hreflang: R1..R12 each exit 1 (R11 exit 1 only through the D-012 addition; Python exits 0 with `pairs OK: 4`); first ERROR lines, for example R1: `/en/training/: target /formazione/ does not list /en/training/ back with language en`, `/formazione/: no en alternate and not allow-listed`, `/formazione/: cannot find the other-language alternate`; R2: `/en/privacy/: x-default https://massimobergi.io/en/privacy/ is not an Italian page`; R3: `/privacy/: no x-default`; R4: `/en/: switcher link href="/formazione/" hreflang="it" lang="it" disagrees with alternate [('it', '/')]`; R5: `/en/training/: 0 language switchers`; R6: `/en/: footer privacy link ['/privacy/'] != /en/privacy/`; R7: `/en/: canonical https://massimobergi.io/ != https://massimobergi.io/en/`; R8: `/: relative or foreign alternate /en/`; R9: `/privacy/: target /en/training/ does not list /privacy/ back with language it`; R10: four `footer privacy link points to nothing` lines; R11: `built pages [...8 pages] differ from the six expected [...] (D-012)` and `pairs [...4 pairs] differ from the three expected [...] (D-012)`; R12: `pair ['/', '/en/']: different alternate sets` and `/: alternates ['it', 'en', 'de', 'x-default'], expected exactly it, en, x-default (D-012)`. R4, R5, R6 (and P1, K3) pass `check:seo` (checked in the scratch site copy: "check:seo passed: 16 check groups"); R3, R7 fail it too. Parity P1..P10 each exit 1 with the named line: P1 `digit multiset DIFF [('12', 1)] [('13', 1)]`... (digits), P2 `tag count DIFF p 49 48` + skeleton, P3 `tag count DIFF li 37 38` + skeleton, P4 `tag count DIFF h2 4 3` and `h3 18 19` + skeleton + heading levels, P5 section/h2/p/a counts, skeleton, heading levels, mailto count and list, per-section lines, P6 `tag count DIFF a 8 9` + skeleton, P7 `element/class skeleton DIFF` (the 011 counts and digits stay equal; the renamed `policy-section` class also makes the section extras of the Privacy pair differ, as in `parity008.py`), P8 `tag count DIFF a 8 7` + skeleton + `mailto count DIFF`, P9 `garante link DIFF 0 1 (expected 1 and 1)` (011 passes it: href changed, counts equal), P10 `time datetime DIFF 2026-11-29 2026-11-28`; control P11 exit 0 on Python and Node. Key facts K1..K7 each exit 1 with `MISSING ...` (K1/K2: 2 pairs, the 12-month phrases occur three times so every occurrence was changed; K3, K4, K5, K6, K7: 1 pair), control K8 (`&#39;` -> `&apos;` in both Privacy pages) exit 0 for `check:keyfacts` and `check:parity`; controls R0, P0, K0 exit 0. Full list per script with outputs: `SCRATCH/s010/out/<copy>/node-*.out`.

  **6. Equivalence (criterion 12).** `tools/equiv.sh` (+ `tools/cmp010.py`, sources below) runs `recip008.py`, `parity011.py`, `parity008.py`, `keyfacts016.py` and the three Node scripts on the real `dist/` (REAL), the 34 named copies and 60 seeded random single-edit copies (seed 20261130; edit list in `SCRATCH/s010/bad/rand-edits.json`; kinds drawn: {"k_cannot": 2, "k_nav": 5, "k_canonical": 6, "fn": 20, "k_footer_link": 4, "k_entity": 2, "k_class": 3, "k_alt_href": 5, "k_htmllang": 5, "k_retag": 3, "k_drop_alt": 4, "k_mailto": 1}). Compared: exit status zero/non-zero; hreflang: sorted `ERROR` lines (Node's lines tagged `(D-012)` are the P6 additions and are split off; the count must equal Python's) and the `pairs OK: N; pending: [...]` figures; parity: the set of failing causes per pair (tag counts with numbers, skeleton, heading levels, digit-multiset lines, mailto count, mailto list, Garante, per-section counts, time) built from `parity011` and `parity008` output against Node's DIFF lines; key facts: sorted `MISSING` lines and the count line. Result of the last run (after the final edit of the scripts): **verdict counts equal 271, cannot-run 4, py-crash 9, P6 1; UNEXPLAINED differences: 0.** The one P6 row is R11 (Python 0, Node 1, by design P6a). "cannot-run" = Python traceback and Node one-line message, both exit 1 (R10 for parity and keyfacts: deleted Privacy pages; rand/001 `<main>` gone; rand/014 `<html lang>` renamed). "py-crash" = nine random copies where the Python original crashes with an IndexError (`lang_self[0]` when a page has no self-referencing alternate: a changed canonical, or the page's own alternate removed or rewritten); Node reports the ordinary ERROR lines and exits 1 too (both exit 1). Nothing else differs. The policy-section number check (stricter than Python, which only prints the number) fired on P5, P7, rand/006 and rand/034, always together with checks that Python also fails, so exit status and cause sets stayed equal. Table (`SCRATCH/s010/equiv.out`; columns python exit/node exit and verdict per script, then the cause or edit):
  ```
input | hreflang py/node verdict | parity py/node verdict | keyfacts py/node verdict | note
K0 | 0/0 equal | 0/0 equal | 0/0 equal | 
K1 | 0/0 equal | 1/1 equal | 1/1 equal | P: digits; K: 2 MISSING
K2 | 0/0 equal | 1/1 equal | 1/1 equal | P: digits; K: 2 MISSING
K3 | 0/0 equal | 0/0 equal | 1/1 equal | K: 1 MISSING
K4 | 0/0 equal | 0/0 equal | 1/1 equal | K: 1 MISSING
K5 | 0/0 equal | 0/0 equal | 1/1 equal | K: 1 MISSING
K6 | 0/0 equal | 0/0 equal | 1/1 equal | K: 1 MISSING
K7 | 0/0 equal | 0/0 equal | 1/1 equal | K: 1 MISSING
K8 | 0/0 equal | 0/0 equal | 0/0 equal | 
P0 | 0/0 equal | 0/0 equal | 0/0 equal | 
P1 | 0/0 equal | 1/1 equal | 0/0 equal | P: digits
P2 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag
P3 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag
P4 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag
P5 | 0/0 equal | 1/1 equal | 1/1 equal | P: headings,mailto-count,mailto-list,section,skeleton,tag; node also counts policy-section number; K: 1 MISSING
P6 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag
P7 | 0/0 equal | 1/1 equal | 0/0 equal | P: section,skeleton; node also counts policy-section number
P8 | 0/0 equal | 1/1 equal | 0/0 equal | P: mailto-count,skeleton,tag
P9 | 0/0 equal | 1/1 equal | 0/0 equal | P: garante
P10 | 0/0 equal | 1/1 equal | 0/0 equal | P: time
P11 | 0/0 equal | 0/0 equal | 0/0 equal | 
R0 | 0/0 equal | 0/0 equal | 0/0 equal | 
R1 | 1/1 equal | 0/0 equal | 0/0 equal | H: 4 ERROR lines equal (+2 D-012 lines)
R2 | 1/1 equal | 0/0 equal | 0/0 equal | H: 2 ERROR lines equal (+2 D-012 lines)
R3 | 1/1 equal | 0/0 equal | 0/0 equal | H: 2 ERROR lines equal (+2 D-012 lines)
R4 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal
R5 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal
R6 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal
R7 | 1/1 equal | 0/0 equal | 0/0 equal | H: 2 ERROR lines equal
R8 | 1/1 equal | 0/0 equal | 0/0 equal | H: 4 ERROR lines equal (+2 D-012 lines)
R9 | 1/1 equal | 0/0 equal | 0/0 equal | H: 5 ERROR lines equal (+2 D-012 lines)
R10 | 1/1 equal | 1/1 cannot-run | 1/1 cannot-run | H: 4 ERROR lines equal (+2 D-012 lines); P: py-crash=True node-cannot-run=True; K: py-crash=True node-cannot-run=True
R11 | 0/1 P6 | 0/0 equal | 0/0 equal | H: explained: D-012 only
R12 | 1/1 equal | 0/0 equal | 0/0 equal | H: 2 ERROR lines equal (+2 D-012 lines)
REAL | 0/0 equal | 0/0 equal | 0/0 equal | 
rand/001 | 0/0 equal | 1/1 cannot-run | 0/0 equal | P: py-crash=True node-cannot-run=True [formazione/index.html: main -> div]
rand/002 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [privacy/index.html: remove language switcher]
rand/003 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 2 [privacy/index.html: canonical changed]
rand/004 | 0/0 equal | 1/1 equal | 0/0 equal | P: section,skeleton,tag [en/privacy/index.html: remove <li> element (74 chars) at main+1632]
rand/005 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag [index.html: remove <a> element (79 chars) at main+532]
rand/006 | 0/0 equal | 1/1 equal | 1/1 equal | P: headings,section,skeleton,tag; node also counts policy-section number; K: 3 MISSING [en/privacy/index.html: remove <section> element (753 chars) at main+4372]
rand/007 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/privacy/index.html: footer privacy link /en/privacy/ -> /privacy/]
rand/008 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 2 [privacy/index.html: canonical changed]
rand/009 | 0/0 equal | 0/0 equal | 0/0 equal | [en/training/index.html: apostrophe entity rewritten]
rand/010 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag [index.html: remove <a> element (79 chars) at main+11404]
rand/011 | 0/0 equal | 1/1 equal | 0/0 equal | P: mailto-count,mailto-list,section,skeleton,tag [privacy/index.html: remove <a> element (68 chars) at main+1143]
rand/012 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag [index.html: remove <a> element (110 chars) at main+10470]
rand/013 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 2 [privacy/index.html: canonical changed]
rand/014 | 1/1 cannot-run | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=True; node ERROR lines: 0 [privacy/index.html: html lang attribute renamed]
rand/015 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [privacy/index.html: remove <h2> element (47 chars) at main+7877]
rand/016 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 2 [formazione/index.html: canonical changed]
rand/017 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [en/training/index.html: remove <h2> element (69 chars) at main+7748]
rand/018 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton [en/training/index.html: class duration -> duration-x]
rand/019 | 1/1 equal | 0/0 equal | 0/0 equal | H: 4 ERROR lines equal (+2 D-012 lines) [privacy/index.html: alternate href https://massimobergi.io/privacy/ -> /privacy/]
rand/020 | 0/0 equal | 1/1 equal | 0/0 equal | P: mailto-count,skeleton,tag [en/training/index.html: remove <a> element (183 chars) at main+5619]
rand/021 | 0/0 equal | 1/1 equal | 0/0 equal | P: section,skeleton,tag [en/privacy/index.html: remove <li> element (47 chars) at main+6617]
rand/022 | 0/0 equal | 1/1 equal | 0/0 equal | P: digits,skeleton,tag [en/training/index.html: remove <p> element (206 chars) at main+11299]
rand/023 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal [index.html: html lang it -> en]
rand/024 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 2 [formazione/index.html: canonical changed]
rand/025 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 2 [index.html: canonical changed]
rand/026 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/privacy/index.html: footer privacy link /en/privacy/ -> /privacy/]
rand/027 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag [en/index.html: remove <p> element (101 chars) at main+4179]
rand/028 | 0/0 equal | 1/1 equal | 0/0 equal | P: mailto-count,mailto-list,section,skeleton,tag [privacy/index.html: remove <a> element (68 chars) at main+1143]
rand/029 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [en/training/index.html: h3 -> h2 at main+6595]
rand/030 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 7 [formazione/index.html: alternate href https://massimobergi.io/formazione/ -> https://massimob]
rand/031 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [formazione/index.html: remove language switcher]
rand/032 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal [index.html: html lang it -> en]
rand/033 | 1/1 equal | 0/0 equal | 0/0 equal | H: 2 ERROR lines equal (+2 D-012 lines) [privacy/index.html: remove <link rel="alternate" hreflang="x-default" href="https://massim]
rand/034 | 0/0 equal | 1/1 equal | 1/1 equal | P: headings,section,skeleton,tag; node also counts policy-section number; K: 1 MISSING [privacy/index.html: remove <section> element (638 chars) at main+6214]
rand/035 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/index.html: remove language switcher]
rand/036 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/index.html: footer privacy link /en/privacy/ -> /privacy/]
rand/037 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [en/training/index.html: h3 -> h2 at main+11232]
rand/038 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal [en/index.html: html lang en -> it]
rand/039 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/training/index.html: footer privacy link /en/privacy/ -> /privacy/]
rand/040 | 1/1 equal | 0/0 equal | 0/0 equal | H: 5 ERROR lines equal [privacy/index.html: html lang it -> en]
rand/041 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal (+2 D-012 lines) [en/training/index.html: remove <link rel="alternate" hreflang="it" href="https://massimobergi.]
rand/042 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton [en/training/index.html: class card-link -> card-link-x]
rand/043 | 0/0 equal | 0/0 equal | 0/0 equal | [en/index.html: mailto address changed]
rand/044 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton [en/training/index.html: class section-head -> section-head-x]
rand/045 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/index.html: remove language switcher]
rand/046 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag [en/training/index.html: remove <p> element (433 chars) at main+7901]
rand/047 | 1/1 equal | 0/0 equal | 0/0 equal | H: 1 ERROR lines equal [en/training/index.html: remove language switcher]
rand/048 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal (+2 D-012 lines) [formazione/index.html: alternate href https://massimobergi.io/en/training/ -> https://massimo]
rand/049 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [formazione/index.html: remove <h2> element (68 chars) at main+887]
rand/050 | 0/0 equal | 1/1 equal | 0/0 equal | P: mailto-count,skeleton,tag [formazione/index.html: remove <a> element (68 chars) at main+7886]
rand/051 | 0/0 equal | 1/1 equal | 0/0 equal | P: skeleton,tag [index.html: remove <a> element (47 chars) at main+11090]
rand/052 | 0/0 equal | 0/0 equal | 0/0 equal | [index.html: apostrophe entity rewritten]
rand/053 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 6 [formazione/index.html: remove <link rel="alternate" hreflang="it" href="https://massimobergi.]
rand/054 | 1/1 equal | 0/0 equal | 0/0 equal | H: 4 ERROR lines equal (+2 D-012 lines) [formazione/index.html: alternate href https://massimobergi.io/formazione/ -> https://massimob]
rand/055 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal [en/training/index.html: html lang en -> it]
rand/056 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [en/privacy/index.html: remove <h2> element (88 chars) at main+6790]
rand/057 | 0/0 equal | 1/1 equal | 0/0 equal | P: digits,headings,skeleton,tag [en/index.html: remove <section> element (1626 chars) at main+6312]
rand/058 | 1/1 py-crash | 0/0 equal | 0/0 equal | H: py-crash=True node-cannot-run=False; node ERROR lines: 5 [en/index.html: alternate href https://massimobergi.io/en/ -> https://massimobergi.io/]
rand/059 | 0/0 equal | 1/1 equal | 0/0 equal | P: headings,skeleton,tag [en/training/index.html: h3 -> h2 at main+10367]
rand/060 | 1/1 equal | 0/0 equal | 0/0 equal | H: 3 ERROR lines equal (+2 D-012 lines) [en/index.html: remove <link rel="alternate" hreflang="it" href="https://massimobergi.]
verdict counts: {'equal': 271, 'cannot-run': 4, 'P6': 1, 'py-crash': 9}
UNEXPLAINED differences: 0
  ```

  **7. Decoding and Unicode (criterion 13)** (`tools/dec010.py` and `dec010.mjs`, output in `SCRATCH/s010/decoding.out`). Entities in `site/dist` (`grep -rhoE '&#?[a-zA-Z0-9]+;' site/dist --include=index.html | sort | uniq -c`): only `&#39;` (86 times). Node decoder versus `html.unescape` on 263 inputs (the dist entity, all 16 table names with and without `;`, in context and with a suffix, 186 numeric forms including 0x00-0x9f, surrogates, 0x10FFFF, 0x110000, huge numbers, `&#X41;`, `&#39`, `&#039;`, and 12 odd strings such as `AT&T`, `&amp;amp;`): identical except two inputs that are outside the closed table by design (P9): `&notit;` (Python `¬it;`) and `&copy;` (Python decodes it; Node leaves it and prints `note: entity &copy; not decoded`, checked on a scratch copy). `\s`: Python and Node (explicit class, not JavaScript's `\s`) match the same 29 code points over all of Unicode. `\d` versus `\p{Nd}`: Python 3 (Unicode 15.1) 680 code points, Node 22.23.5 (Unicode 17.0, ICU 78.3) 770; the 90 Node-only code points are all unassigned in Python's Unicode version (nine new digit blocks), so this is a Unicode-version difference, not a logic one; no page holds them. A text with a non-ASCII digit (U+0663 U+0664), NBSP, U+0085, U+001C, `&#39;`, `&nbsp;` and U+FEFF collapses to the same string in Python and Node, same digit runs (`['\u0663\u0664', '12', '2026']`).

  **8. Other checks.** `npm run build` ok (6 pages), `npm run check` 0 errors / 0 warnings / 0 hints, `npm run check:seo` exit 0 (16 groups), `dist/` hash list identical (criterion 5; html-validate, Lighthouse and the other table rows are unaffected because `dist/` is byte-identical, not re-run). `node --check` passes on the four files. Criterion 4 greps: only `node:` and `./lib/dist.mjs` imports; no write, network or subprocess call. `grep -n ALLOW check-hreflang.mjs`: `const ALLOW_UNPAIRED = {};` (empty). `find site -name '*.py' -not -path '*/node_modules/*'` prints nothing. Criterion 16 greps (private patterns; `ingegnere|ing.|prezz|price|euro sign|DA COMPILARE|ipotesi`) print nothing on the four new files (the euro-sign escapes of the entity table are written as `\u20ac` escapes); `docs/testing.md` content greps on `site/dist` print nothing; `xmllint --noout site/dist/sitemap.xml` ok; `grep -rniE 'metropolitana|emergenza|metro|gallo|cesvip|tedoldi|ciao@' site/dist site/src site/scripts` matches only the forbidden-word list at line 233 of `check-seo.mjs`. The repository root has no `package.json` and no `node_modules`. No Partita IVA or other private value anywhere; `PUBLIC_VAT_NUMBER` unset for the build.

  **9. Deviations and decisions to note.** (a) Exit 1 for "cannot run" as specified; messages go to stderr, one line, prefixed `check:<name>: cannot run:`. (b) Python crashes where Node reports properly: a page with no self-referencing alternate (Python `IndexError`), missing `<html lang>`/`<footer>`/`<main>`/file (traceback): the exit status is the same (1). (c) hreflang: the two P6 additions print `ERROR ... (D-012)` lines and count in `errors: M`; on R1, R2, R3, R8, R9, R10, R12 and on every random copy that breaks a pair they add two extra lines (the Python lines are all present, count and text equal). (d) parity prints, for the Privacy pair, extra lines (`mailto list DIFF`, `garante link DIFF`, `policy-section count DIFF`, `s<i> p/ul/li/h3/a/time ... <-- DIFF`, `time datetime DIFF`) and its pair line reports the combined number of differences of that pair; the TOTAL is therefore the 011 total plus the extras (not the sum of two Python scripts, which count the shared checks twice); the section-number check is stricter than `parity008.py` (which printed it but did not fail). (e) Numeric entity decoding follows Python (including the invalid-charref table); named entities: closed table of 16 names plus the legacy no-semicolon forms (`&amp` etc.), anything else left as is with a `note:` line (P9). (f) An unreadable page (invalid UTF-8) is a "cannot run" line (Python would crash). (g) Pair order of `check:all`: unchanged from P5. (h) `--dist=<dir>` also accepted. (i) The task criterion 9 asks R10 to give "the same ERROR lines" as Python: the four Python lines are present, plus two `(D-012)` lines.

  **10. Proposed additions for the orchestrator (not applied; I did not edit `docs/` or `AGENTS.md`).**
  - `docs/testing.md`, new section after the table (exactly as in "Proposed additions" above, point 1): heading `## Pre-publish command (run in \`site/\`)`, the block `npm run build` / `npm run check:all`, and the paragraph saying `check:all` runs, in order and stopping at the first failure, `astro check`, `check:seo`, `check:hreflang`, `check:parity` and `check:keyfacts`, reads `dist/` (build first), and does not replace the links/anchors, HTML validity, Lighthouse, JSON-LD validation, content-grep, `xmllint` and live-check rows.
  - `docs/testing.md` table: hreflang row "How" = `npm run check:hreflang` on the build (keep the `curl` command for the live site); sitemap row "How" adds `npm run check:seo`.
  - `AGENTS.md` Commands table, new row: `| Run all the scripted pre-publish checks (after a build, in \`site/\`) | \`npm run check:all\` |`.
  - `docs/deployment.md` / the AD-005 workflow (the maintainer's): `npm ci`, `npm run build`, `npm run check:all` before the approval step.
  - Maintenance note for the key-facts phrases: an approved change of the Privacy copy updates the matching pair in `check-keyfacts.mjs` in the same task (P8).

  **11. Sources of the scratchpad tools (so the proof can be redone; Python only in the scratchpad, run as `python3 -I`).** `tools/equiv.sh`:
  ```bash
  #!/usr/bin/env bash
  # Task 010 equivalence harness: Python originals vs Node ports on every copy under bad/ (named + random) and on the real dist.
  # Usage: equiv.sh   (run from anywhere; writes out/<copy>/*.out and prints the table via cmp010.py)
  S=/tmp/claude-1000/-home-bergimax-Projects-myVPS/a81290dd-6410-486b-8662-d295c48630bd/scratchpad/s010
  SITE=/home/bergimax/Projects/myVPS/site
  O=$S/base/originals
  rm -rf "$S/out"; mkdir -p "$S/out"
  run_copy() { # $1 = name, $2 = site root (contains dist/)
    local n=$1 r=$2 d="$S/out/$1"; mkdir -p "$d"
    for p in recip008 parity011 parity008 keyfacts016; do
      python3 -I "$O/$p.py" "$r/dist" >"$d/py-$p.out" 2>"$d/py-$p.err"; echo $? >"$d/py-$p.rc"
    done
    for s in hreflang parity keyfacts; do
      node "$SITE/scripts/check-$s.mjs" "$r" >"$d/node-$s.out" 2>"$d/node-$s.err"; echo $? >"$d/node-$s.rc"
    done
  }
  run_copy REAL "$SITE"
  for c in "$S"/bad/*/ "$S"/bad/rand/*/; do
    n=${c#"$S/bad/"}; n=${n%/}
    [ "$n" = rand ] && continue
    run_copy "$n" "${c%/}"
  done
  python3 -I "$S/tools/cmp010.py" "$S/out" "$S/bad/rand-edits.json"
  ```
  `tools/mkbad010.py`:
  ```python
  #!/usr/bin/env python3
  """Task 010 maker of broken copies (outside the repository). Usage: python3 -I mkbad010.py <base-dist> <out-dir>
  Each copy is a full site root: <out>/<NAME>/dist/ . Named copies of the task (R0..R12, P0..P11, K0..K8) plus a seeded random sweep
  (<out>/rand/NNN/dist) and rand-edits.json (seed and edit list)."""
  import json, os, random, re, shutil, sys
  
  BASE, OUT = sys.argv[1], sys.argv[2]
  SEED, NRAND = 20261130, 60
  PAGES = ['index.html', 'formazione/index.html', 'privacy/index.html', 'en/index.html', 'en/training/index.html', 'en/privacy/index.html']
  
  
  def new(name):
      d = os.path.join(OUT, name)
      if os.path.exists(d): shutil.rmtree(d)
      shutil.copytree(BASE, os.path.join(d, 'dist'))
      return os.path.join(d, 'dist')
  
  
  def rd(dist, f): return open(os.path.join(dist, f), encoding='utf-8').read()
  def wr(dist, f, t): open(os.path.join(dist, f), 'w', encoding='utf-8').write(t)
  
  
  def sub1(t, old, newv, what=''):
      assert old in t, f'pattern not found: {what or old[:60]}'
      return t.replace(old, newv, 1)
  
  
  def in_main(t, fn):
      m = re.search(r'<main.*?</main>', t, re.S)
      return t[:m.start()] + fn(m.group(0)) + t[m.end():]
  
  
  def edit(dist, f, fn):
      wr(dist, f, fn(rd(dist, f)))
  
  
  def resub1(t, pat, repl, flags=re.S):
      r, n = re.subn(pat, repl, t, count=1, flags=flags)
      assert n == 1, f'regex not found: {pat[:60]}'
      return r
  
  
  ALT = r'<link rel="alternate" hreflang="%s" href="[^"]*">'
  mk = {}
  
  
  def R(name):
      def deco(fn): mk[name] = fn; return fn
      return deco
  
  
  # ---- controls ------------------------------------------------------------------------------------------------------
  for c in ('R0', 'P0', 'K0'):
      mk[c] = lambda d: None
  
  # ---- hreflang -------------------------------------------------------------------------------------------------------
  mk['R1'] = lambda d: edit(d, 'formazione/index.html', lambda t: resub1(t, ALT % 'en', ''))
  mk['R2'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: sub1(t, '<link rel="alternate" hreflang="x-default" href="https://massimobergi.io/privacy/">', '<link rel="alternate" hreflang="x-default" href="https://massimobergi.io/en/privacy/">'))
  mk['R3'] = lambda d: edit(d, 'privacy/index.html', lambda t: resub1(t, ALT % 'x-default', ''))
  mk['R4'] = lambda d: edit(d, 'en/index.html', lambda t: sub1(t, '<a href="/" hreflang="it"', '<a href="/formazione/" hreflang="it"'))
  mk['R5'] = lambda d: edit(d, 'en/training/index.html', lambda t: resub1(t, r'<nav class="lang-switch".*?</nav>', ''))
  
  
  def r6(d):
      def f(t):
          i = t.index('<footer')
          return t[:i] + sub1(t[i:], '<a href="/en/privacy/">', '<a href="/privacy/">')
      edit(d, 'en/index.html', f)
  mk['R6'] = r6
  mk['R7'] = lambda d: edit(d, 'en/index.html', lambda t: resub1(t, r'(<link rel="canonical" href=")[^"]*', r'\1https://massimobergi.io/'))
  mk['R8'] = lambda d: edit(d, 'index.html', lambda t: sub1(t, '<link rel="alternate" hreflang="en" href="https://massimobergi.io/en/">', '<link rel="alternate" hreflang="en" href="/en/">'))
  mk['R9'] = lambda d: edit(d, 'privacy/index.html', lambda t: sub1(t, '<link rel="alternate" hreflang="en" href="https://massimobergi.io/en/privacy/">', '<link rel="alternate" hreflang="en" href="https://massimobergi.io/en/training/">'))
  
  
  def r10(d):
      shutil.rmtree(os.path.join(d, 'privacy')); shutil.rmtree(os.path.join(d, 'en', 'privacy'))
  mk['R10'] = r10
  
  
  def r11(d):
      for src, dst, lang in (('privacy', 'notes', 'it'), ('en/privacy', 'en/notes', 'en')):
          t = rd(d, src + '/index.html')
          i = t.index('<footer')
          head, foot = t[:i], t[i:]
          head = head.replace('https://massimobergi.io/privacy/', 'https://massimobergi.io/notes/').replace('https://massimobergi.io/en/privacy/', 'https://massimobergi.io/en/notes/')
          head = head.replace('href="/en/privacy/"', 'href="/en/notes/"').replace('href="/privacy/"', 'href="/notes/"')
          os.makedirs(os.path.join(d, dst), exist_ok=True)
          wr(d, dst + '/index.html', head + foot)
  mk['R11'] = r11
  mk['R12'] = lambda d: edit(d, 'index.html', lambda t: sub1(t, '<link rel="alternate" hreflang="en" href="https://massimobergi.io/en/">', '<link rel="alternate" hreflang="en" href="https://massimobergi.io/en/"><link rel="alternate" hreflang="de" href="https://massimobergi.io/en/">'))
  
  # ---- parity ---------------------------------------------------------------------------------------------------------
  mk['P1'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: sub1(m, '12 months', '13 months')))
  mk['P2'] = lambda d: edit(d, 'en/index.html', lambda t: in_main(t, lambda m: resub1(m, r'<p[ >].*?</p>', '')))
  mk['P3'] = lambda d: edit(d, 'formazione/index.html', lambda t: in_main(t, lambda m: resub1(m, r'<li[ >](?:(?!<li[ >]).)*?</li>', '')))
  
  
  def p4(d):
      def f(m):
          m = resub1(m, r'<h2( [^>]*)?>', lambda x: x.group(0).replace('<h2', '<h3')) if False else m
          mm = re.search(r'<h2([ >])(.*?)</h2>', m, re.S)
          return m[:mm.start()] + '<h3' + mm.group(1) + mm.group(2) + '</h3>' + m[mm.end():]
      edit(d, 'en/training/index.html', lambda t: in_main(t, f))
  mk['P4'] = p4
  mk['P5'] = lambda d: edit(d, 'privacy/index.html', lambda t: in_main(t, lambda m: resub1(m, r'<section class="policy-section".*?</section>', '')))
  mk['P6'] = lambda d: edit(d, 'en/index.html', lambda t: in_main(t, lambda m: sub1(m, '<main id="main">', '<main id="main"><a href="/en/training/">Training</a>')))
  mk['P7'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: sub1(m, 'class="policy-section"', 'class="policy-sect"')))
  mk['P8'] = lambda d: edit(d, 'en/index.html', lambda t: in_main(t, lambda m: resub1(m, r'<a [^>]*href="mailto:[^"]*"[^>]*>.*?</a>', '')))
  mk['P9'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: sub1(m, '<a href="https://www.garanteprivacy.it" rel="noopener">', '<a href="https://www.garanteprivacy.it/home" rel="noopener">')))
  mk['P10'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: sub1(t, '<time datetime="2026-11-29">', '<time datetime="2026-11-28">'))
  
  
  def p11(d):
      def f(m):
          m = sub1(m, '12 months', 'months')   # one digit run removed here ...
          return sub1(m, 'Umami', 'Umami 12')  # ... and added elsewhere on the same page
      edit(d, 'en/privacy/index.html', lambda t: in_main(t, f))
  mk['P11'] = p11
  
  # ---- key facts ------------------------------------------------------------------------------------------------------
  mk['K1'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: m.replace('12 months from the last contact', '6 months from the last contact')))
  mk['K2'] = lambda d: edit(d, 'privacy/index.html', lambda t: in_main(t, lambda m: m.replace('12 mesi dall&#39;ultimo contatto', '6 mesi dall&#39;ultimo contatto')))
  mk['K3'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: m.replace('I do not disclose your data to anyone else', 'I keep your data')))
  mk['K4'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: m.replace('I do not use cookies', 'I use a few things')))
  mk['K5'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: m.replace('Hostinger', 'my host')))
  mk['K6'] = lambda d: edit(d, 'privacy/index.html', lambda t: in_main(t, lambda m: m.replace('Garante per la protezione dei dati personali', 'Autorita di controllo')))
  mk['K7'] = lambda d: edit(d, 'en/privacy/index.html', lambda t: in_main(t, lambda m: m.replace('Lumezzane (province of Brescia, Italy)', 'Lumezzane (BS)')))
  
  
  def k8(d):
      for f in ('privacy/index.html', 'en/privacy/index.html'):
          t = rd(d, f); assert '&#39;' in t
          wr(d, f, t.replace('&#39;', '&apos;'))
  mk['K8'] = k8
  
  for name, fn in mk.items():
      fn(new(name))
  
  # ---- seeded random sweep: one single edit on one page ----------------------------------------------------------------
  PHRASES = ['12 mesi', 'Non comunico i tuoi dati a nessun altro', 'non uso cookie', 'Hostinger', 'Gmail', 'Umami', 'stats.massimobergi.io', 'I do not use cookies',
             'Lumezzane (province of Brescia, Italy)', 'within one month at the latest', 'a honeypot', '12 months']
  
  
  def k_drop_alt(rng, f, t):
      ms = list(re.finditer(r'<link rel="alternate"[^>]*>', t)); m = rng.choice(ms)
      return t[:m.start()] + t[m.end():], f'remove {m.group(0)}'
  
  
  def k_alt_href(rng, f, t):
      ms = list(re.finditer(r'(<link rel="alternate" hreflang="[^"]+" href=")([^"]+)(">)', t)); m = rng.choice(ms)
      new_h = rng.choice([m.group(2).replace('https://massimobergi.io', ''), m.group(2)[:-1], 'https://massimobergi.io' + rng.choice(['/', '/en/', '/formazione/', '/en/training/']), m.group(2).replace('https', 'http')])
      if new_h == m.group(2): new_h += 'x/'
      return t[:m.start(2)] + new_h + t[m.end(2):], f'alternate href {m.group(2)} -> {new_h}'
  
  
  def k_canonical(rng, f, t):
      m = re.search(r'(<link rel="canonical" href=")([^"]+)', t)
      return t[:m.start(2)] + m.group(2).rstrip('/') + '/x/' + t[m.end(2):], 'canonical changed'
  
  
  def k_digit(rng, f, t):
      ms = list(re.finditer(r'\d', re.search(r'<main.*?</main>', t, re.S).group(0)))
      off = re.search(r'<main', t).start(); m = rng.choice(ms)
      d = str((int(m.group(0)) + rng.randint(1, 8)) % 10)
      return t[:off + m.start()] + d + t[off + m.end():], f'digit {m.group(0)} -> {d} at main+{m.start()}'
  
  
  def k_drop_el(tag):
      def fn(rng, f, t):
          mm = re.search(r'<main.*?</main>', t, re.S); m0 = mm.group(0)
          ms = list(re.finditer(r'<%s[ >](?:(?!<%s[ >]).)*?</%s>' % (tag, tag, tag), m0, re.S))
          if not ms: return None
          m = rng.choice(ms)
          return t[:mm.start() + m.start()] + t[mm.start() + m.end():], f'remove <{tag}> element ({m.end() - m.start()} chars) at main+{m.start()}'
      return fn
  
  
  def k_retag(rng, f, t):
      mm = re.search(r'<main.*?</main>', t, re.S); m0 = mm.group(0)
      ms = list(re.finditer(r'<h([23])([ >])(.*?)</h\1>', m0, re.S))
      if not ms: return None
      m = rng.choice(ms); n = '3' if m.group(1) == '2' else '2'
      rep = f'<h{n}{m.group(2)}{m.group(3)}</h{n}>'
      return t[:mm.start() + m.start()] + rep + t[mm.start() + m.end():], f'h{m.group(1)} -> h{n} at main+{m.start()}'
  
  
  def k_class(rng, f, t):
      mm = re.search(r'<main.*?</main>', t, re.S); m0 = mm.group(0)
      ms = list(re.finditer(r'class="([^"]*)"', m0)); m = rng.choice(ms)
      return t[:mm.start() + m.start(1)] + m.group(1) + '-x' + t[mm.start() + m.end(1):], f'class {m.group(1)} -> {m.group(1)}-x'
  
  
  def k_nav(rng, f, t):
      return re.sub(r'<nav class="lang-switch".*?</nav>', '', t, count=1, flags=re.S), 'remove language switcher'
  
  
  def k_footer_link(rng, f, t):
      i = t.index('<footer'); o = '/en/privacy/' if '"/en/privacy/"' in t[i:] else '/privacy/'
      n = '/privacy/' if o == '/en/privacy/' else '/en/privacy/'
      return t[:i] + t[i:].replace(f'<a href="{o}">', f'<a href="{n}">', 1), f'footer privacy link {o} -> {n}'
  
  
  def k_htmllang(rng, f, t):
      m = re.search(r'<html lang="(\w+)"', t); n = 'en' if m.group(1) == 'it' else 'it'
      return t[:m.start(1)] + n + t[m.end(1):], f'html lang {m.group(1)} -> {n}'
  
  
  def k_phrase(rng, f, t):
      mm = re.search(r'<main.*?</main>', t, re.S); m0 = mm.group(0).replace('&#39;', "'")
      ph = [p for p in PHRASES if p in m0]
      if not ph or "'" in ''.join(ph): pass
      if not ph: return None
      p = rng.choice(ph)
      raw = mm.group(0)
      if p not in raw: return None
      return t[:mm.start()] + raw.replace(p, 'XX', 1) + t[mm.end():], f'phrase "{p}" -> XX in main'
  
  
  def k_entity(rng, f, t):
      if '&#39;' not in t: return None
      return t.replace('&#39;', rng.choice(['&apos;', '&#x27;', '&rsquo;', '&#039;'])), 'apostrophe entity rewritten'
  
  
  def k_mailto(rng, f, t):
      m = re.search(r'href="mailto:[^"]*"', t)
      if not m: return None
      return t[:m.start()] + 'href="mailto:other@example.org"' + t[m.end():], 'mailto address changed'
  
  
  def k_cannot(rng, f, t):
      k = rng.choice(['main', 'footer', 'lang'])
      if k == 'main': return t.replace('<main', '<div', 1).replace('</main>', '</div>', 1), 'main -> div'
      if k == 'footer': return t.replace('<footer', '<div', 1).replace('</footer>', '</div>', 1), 'footer -> div'
      return t.replace('<html lang="', '<html data-l="', 1), 'html lang attribute renamed'
  
  
  KINDS = [k_drop_alt, k_alt_href, k_canonical, k_digit, k_drop_el('p'), k_drop_el('li'), k_drop_el('a'), k_drop_el('section'), k_drop_el('h2'), k_retag, k_class, k_nav,
           k_footer_link, k_htmllang, k_phrase, k_phrase, k_entity, k_mailto, k_cannot]
  rng = random.Random(SEED)
  log = []
  i = 0
  while i < NRAND:
      f = rng.choice(PAGES); kind = rng.choice(KINDS)
      t = open(os.path.join(BASE, f), encoding='utf-8').read()
      try:
          r = kind(rng, f, t)
      except (AttributeError, IndexError, ValueError):
          r = None
      if r is None or r[0] == t: continue
      i += 1
      name = f'rand/{i:03d}'
      d = new(name); wr(d, f, r[0])
      log.append({'copy': name, 'page': f, 'kind': kind.__name__ if hasattr(kind, '__name__') else 'k', 'edit': r[1]})
  json.dump({'seed': SEED, 'edits': log}, open(os.path.join(OUT, 'rand-edits.json'), 'w'), indent=1)
  print(len(mk), 'named copies,', len(log), 'random copies, seed', SEED)
  ```
  `tools/cmp010.py`:
  ```python
  #!/usr/bin/env python3
  """Compares the outputs of the Python originals and the Node ports (see equiv.sh). Usage: cmp010.py <out-dir> <rand-edits.json>"""
  import os, re, sys, json
  OUT = sys.argv[1]; EDITS = {e['copy']: e for e in json.load(open(sys.argv[2]))['edits']}
  def rd(n, f):
      p = os.path.join(OUT, n, f)
      return open(p, encoding='utf-8').read() if os.path.exists(p) else ''
  def rc(n, f): return int(rd(n, f).strip())
  
  def hreflang(n):
      py, nd = rd(n, 'py-recip008.out'), rd(n, 'node-hreflang.out')
      pe, ne = rc(n, 'py-recip008.rc'), rc(n, 'node-hreflang.rc')
      pyerr = [l for l in py.splitlines() if l.startswith('ERROR ')]
      allnd = [l for l in nd.splitlines() if l.startswith('ERROR ')]
      ndp6 = [l for l in allnd if l.endswith('(D-012)')]; ndc = [l for l in allnd if not l.endswith('(D-012)')]
      pyfin = re.search(r'^pairs OK: (\d+); pending: (\[.*?\]); errors: (\d+)$', py, re.M)
      ndfin = re.search(r'^pairs OK: (\d+); pending: (\[.*?\]); errors: (\d+)$', nd, re.M)
      pycrash = 'Traceback' in rd(n, 'py-recip008.err'); ndcant = 'cannot run' in rd(n, 'node-hreflang.err')
      if pycrash or ndcant:
          lab = 'DIFF' if pe != ne or pe != 1 else ('cannot-run' if ndcant else 'py-crash')
          return (lab, pe, ne, f'py-crash={pycrash} node-cannot-run={ndcant}; node ERROR lines: {len(allnd)}')
      if pe != ne:
          why = 'explained: D-012 only' if (ne == 1 and pe == 0 and ndp6 and sorted(ndc) == sorted(pyerr)) else 'UNEXPLAINED exit'
          return ('P6' if why.startswith('explained') else 'DIFF', pe, ne, why)
      ok = sorted(pyerr) == sorted(ndc) and pyfin and ndfin and pyfin.group(1) == ndfin.group(1) and pyfin.group(2) == ndfin.group(2) and int(pyfin.group(3)) == len(ndc) and int(ndfin.group(3)) == len(allnd)
      return ('equal' if ok else 'DIFF', pe, ne, f'{len(ndc)} ERROR lines equal' + (f' (+{len(ndp6)} D-012 lines)' if ndp6 else ''))
  
  PRE = re.compile(r'^(.*) vs (.*): (OK|DIFFERENCES \d+)')
  def tokens_node(out):
      toks, pend, pair = set(), [], 0
      for l in out.splitlines():
          m = PRE.match(l)
          if m:
              toks |= {(pair,) + t for t in pend}; pend = []; pair += 1; continue
          s = l.strip()
          if s.startswith('tag count DIFF'): pend.append(('tag',) + tuple(s.split()[3:]))
          elif s.startswith('element/class skeleton DIFF'): pend.append(('skeleton',))
          elif s.startswith('heading levels DIFF'): pend.append(('headings',))
          elif s.startswith('digit multiset DIFF'): pend.append(('digits', s[len('digit multiset DIFF'):].strip()))
          elif s.startswith('mailto count DIFF'): pend.append(('mailto-count',))
          elif s.startswith('mailto list DIFF'): pend.append(('mailto-list',))
          elif s.startswith('garante link DIFF'): pend.append(('garante',))
          elif s.startswith('policy-section count DIFF'): pend.append(('section-count',))
          elif re.match(r's\d+ p/ul/li/h3/a/time .*<-- DIFF', s): pend.append(('section', re.match(r's(\d+)', s).group(1), s))
          elif s.startswith('time datetime DIFF'): pend.append(('time',))
      return toks
  def tokens_py(o11, o8):
      toks = tokens_node(o11)  # parity011 prints exactly the same line formats
      pend = []
      for l in o8.splitlines():
          s = l.strip()
          m = re.match(r'(\w+) (\d+) (\d+) <-- DIFF', s)
          if re.match(r's\d+ p/ul/li/h3/a/time .*<-- DIFF', s): pend.append(('section', re.match(r's(\d+)', s).group(1), s))
          elif s.startswith('element/class skeleton identical: False'): pend.append(('skeleton',))
          elif s.startswith('heading level sequence identical: False'): pend.append(('headings',))
          elif s.startswith('mailto ') and s.endswith('False'): pend.append(('mailto-list',))
          elif re.match(r'garante (\d+) (\d+)$', s) and s != 'garante 1 1': pend.append(('garante',))
          elif s.startswith('time ['):
              a = re.findall(r"\('([^']*)',", s)
              half = s.split('] [')
              ta = re.findall(r"\('([^']*)',", half[0]); tb = re.findall(r"\('([^']*)',", half[1]) if len(half) > 1 else []
              if not ta or not tb or ta[0] != tb[0]: pend.append(('time',))
          elif s.startswith('digits IT') and s.endswith('equal False'): pend.append(('digits8',))
          elif re.match(r'sections (\d+) (\d+)$', s):
              a, b = re.match(r'sections (\d+) (\d+)$', s).groups()
              if a != b: pend.append(('section-count',))
          elif m: pend.append(('tag8', m.group(1)))
      return toks, {(2,) + t for t in pend}
  def parity(n):
      p11, p8, nd = rd(n, 'py-parity011.out'), rd(n, 'py-parity008.out'), rd(n, 'node-parity.out')
      e11, e8, ne = rc(n, 'py-parity011.rc'), rc(n, 'py-parity008.rc'), rc(n, 'node-parity.rc')
      pe = 1 if (e11 or e8) else 0
      crash = 'Traceback' in rd(n, 'py-parity011.err') + rd(n, 'py-parity008.err'); cant = 'cannot run' in rd(n, 'node-parity.err')
      if crash or cant: return (('cannot-run' if cant else 'py-crash') if pe == ne == 1 else 'DIFF', pe, ne, f'py-crash={crash} node-cannot-run={cant}')
      t11, t8 = tokens_py(p11, p8); tn = tokens_node(nd)
      # normalise: parity008's own duplicates of the 011 checks (tag8 / digits8) are compared through the 011 tokens only
      py = set(t11) | {t for t in t8 if t[1] not in ('tag8', 'digits8')}
      pyx = {t for t in t8 if t[1] in ('tag8', 'digits8')}
      tn_cmp = {t for t in tn if t[1] != 'section-count'}; py_cmp = {t for t in py if t[1] != 'section-count'}
      extra_nd = {t for t in tn if t[1] == 'section-count'}
      if pe != ne: return ('DIFF', pe, ne, f'exit differs; py tokens {sorted(py_cmp)} node {sorted(tn_cmp)}')
      if tn_cmp != py_cmp:
          return ('DIFF', pe, ne, f'tokens differ: py-only {sorted(py_cmp - tn_cmp)} node-only {sorted(tn_cmp - py_cmp)}')
      note = ('; node also counts policy-section number' if extra_nd else '')
      return ('equal', pe, ne, ','.join(sorted({t[1] for t in tn_cmp})) + note)
  def keyfacts(n):
      py, nd = rd(n, 'py-keyfacts016.out'), rd(n, 'node-keyfacts.out')
      pe, ne = rc(n, 'py-keyfacts016.rc'), rc(n, 'node-keyfacts.rc')
      crash = 'Traceback' in rd(n, 'py-keyfacts016.err'); cant = 'cannot run' in rd(n, 'node-keyfacts.err')
      if crash or cant: return (('cannot-run' if cant else 'py-crash') if pe == ne == 1 else 'DIFF', pe, ne, f'py-crash={crash} node-cannot-run={cant}')
      pm = sorted(l for l in py.splitlines() if l.startswith('MISSING')); nm = sorted(l for l in nd.splitlines() if l.startswith('MISSING'))
      pf = re.findall(r'^key facts: .*$', py, re.M); nf = re.findall(r'^key facts: .*$', nd, re.M)
      ok = pe == ne and pm == nm and pf == nf
      return ('equal' if ok else 'DIFF', pe, ne, f'{len(nm)} MISSING')
  
  names = sorted(d for d in os.listdir(OUT))
  def key(n):
      m = re.match(r'([A-Z]+|rand|REAL)/?(\d*)', n); return (0 if n == 'REAL' else 1 if not n.startswith('rand') else 2, m.group(1), int(m.group(2) or 0) if m.group(2).isdigit() else 0, n)
  allnames = []
  for root, dirs, files in os.walk(OUT):
      if any(f.endswith('.rc') for f in files): allnames.append(os.path.relpath(root, OUT))
  allnames.sort(key=lambda n: (n.startswith('rand'), n if not n.startswith('rand') else n, ))
  def nk(n):
      m = re.match(r'([A-Za-z]+)(\d+)$', n)
      return (1 if n.startswith('rand') else 0, m.group(1) if m else n, int(m.group(2)) if m else 0, n)
  allnames.sort(key=nk)
  print(f'{"input":9} | {"hreflang py/node":17} {"verdict":10} | {"parity py/node":15} {"verdict":10} | {"keyfacts py/node":17} {"verdict":10} | note')
  bad = 0; counts = {}
  for n in allnames:
      h, p, k = hreflang(n), parity(n), keyfacts(n)
      notes = []
      for tag, r in (('H', h), ('P', p), ('K', k)):
          counts[r[0]] = counts.get(r[0], 0) + 1
          if r[0] == 'DIFF': bad += 1
          if r[3] and (r[1] == 1 or r[2] == 1): notes.append(f'{tag}: {r[3]}')
      e = EDITS.get(n)
      print(f'{n:9} | {h[1]}/{h[2]:<15} {h[0]:10} | {p[1]}/{p[2]:<13} {p[0]:10} | {k[1]}/{k[2]:<15} {k[0]:10} | {"; ".join(notes)}' + (f'  [{e["page"]}: {e["edit"][:70]}]' if e else ''))
  print('verdict counts:', counts)
  print('UNEXPLAINED differences:', bad)
  sys.exit(1 if bad else 0)
  ```
  `tools/dec010.py`:
  ```python
  import html, json, re, subprocess, sys, os, unicodedata
  T='/tmp/claude-1000/-home-bergimax-Projects-myVPS/a81290dd-6410-486b-8662-d295c48630bd/scratchpad/s010/tools/dec010.mjs'
  def node(mode, inp=''):
      return json.loads(subprocess.run(['node', T, mode], input=inp, capture_output=True, text=True, check=True).stdout)
  # (1) entities that occur in dist
  found = subprocess.run("grep -rhoE '&#?[a-zA-Z0-9]+;' /home/bergimax/Projects/myVPS/site/dist --include=index.html | sort -u", shell=True, capture_output=True, text=True).stdout.split()
  # (2) the table of the helper, with and without the semicolon, in context, plus numeric forms and unknown names
  names = 'amp lt gt quot apos nbsp middot mdash ndash hellip rsquo lsquo rdquo ldquo laquo raquo'.split()
  table = [f'&{n};' for n in names] + [f'&{n}' for n in names] + [f'a&{n}b' for n in names] + [f'&{n}x;' for n in names]
  numeric = [f'&#{c};' for c in list(range(0, 0xa0)) + [0xa0, 0xe8, 0x2019, 0x10ffff, 0x110000, 0xd800, 0xdfff, 0xfdd0, 0xfffe, 0x1fffe, 99999999999]] \
          + [f'&#x{c:x};' for c in [0x27, 0x41, 0x2019, 0x1F600, 0xFFFF, 0x10FFFF, 0x110000]] + ['&#X41;', '&#39', '&#039;', '&#x27', '&#;', '&#x;', '&#39;&#39;', '&#00000000039;']
  odd = ['&', 'A&B', 'AT&T rocks', '&&amp;', '&;', '&unknownname;', '&ampfoo;', '&notit;', '&lt;&gt;&amp;', '&amp;amp;', 'x &copy; y', '&nbsp;&nbsp;']
  inputs = found + table + numeric + odd
  res = node('decode', '\n'.join(inputs) + '\n')
  diff = [(i, n, html.unescape(i)) for i, n in res if html.unescape(i) != n]
  print('entities found in dist:', found)
  print('inputs compared:', len(res), '(dist', len(found), '+ table', len(table), '+ numeric', len(numeric), '+ odd', len(odd), ')')
  print('differences Node vs html.unescape:', len(diff))
  for i, n, p in diff: print('   ', repr(i), 'node', repr(n), 'python', repr(p))
  # (3) \s and \d sets over all code points
  s = node('sets')
  pyws = [c for c in range(0x110000) if not 0xd800 <= c <= 0xdfff and re.fullmatch(r'\s', chr(c))]
  pynd = [c for c in range(0x110000) if not 0xd800 <= c <= 0xdfff and re.fullmatch(r'\d', chr(c))]
  print(r'\s: python', len(pyws), 'node', len(s['ws']), 'equal', pyws == s['ws'])
  print(r'\d: python', len(pynd), 'node', len(s['nd']), 'equal', pynd == s['nd'], '(python unicode', unicodedata.unidata_version, ')')
  # (4) text with a non-ASCII digit and non-breaking space: same collapsed text and same digit multiset
  sample = '<p>Tel  ٣٤ &#39;x&#39;  12&nbsp;&nbsp;mesi\x85\x1c 2026﻿ok</p>'
  pt = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', sample)))
  nt = node('text', sample)
  print('text equal:', pt == nt, repr(pt))
  print('digits python', re.findall(r'\d+', pt), 'node-text digits (python re over node text)', re.findall(r'\d+', nt))
  ```
  `tools/dec010.mjs`:
  ```js
  // Node side of the decoding proof: reads one entity-string per line from stdin, prints JSON of the decoded strings; and the \s / \d sets.
  import { decodeEntities, visibleText, WS_CLASS } from '/home/bergimax/Projects/myVPS/site/scripts/lib/dist.mjs';
  import { readFileSync } from 'node:fs';
  const mode = process.argv[2];
  if (mode === 'decode') {
    const lines = readFileSync(0, 'utf8').split('\n').filter((l) => l !== '');
    console.log(JSON.stringify(lines.map((l) => [l, decodeEntities(l, new Set())])));
  } else if (mode === 'sets') {
    const ws = new RegExp(`^${WS_CLASS}$`), nd = /^\p{Nd}$/u;
    const w = [], d = [];
    for (let c = 0; c <= 0x10ffff; c++) { if (c >= 0xd800 && c <= 0xdfff) continue; const ch = String.fromCodePoint(c); if (ws.test(ch)) w.push(c); if (nd.test(ch)) d.push(c); }
    console.log(JSON.stringify({ ws: w, nd: d }));
  } else if (mode === 'text') {
    console.log(JSON.stringify(visibleText(readFileSync(0, 'utf8'), new Set())));
  }
  ```
- Tester:
- Reviewer:

- Reviewer (2026-11-30, summary pasted by the orchestrator; acted also as Tester): **APPROVE**, no P1/P2. Only the three scripts, `lib/dist.mjs` and the `scripts` entries of `package.json` changed; no dependency, lockfile and `check-seo.mjs` cmp-identical, `dist/` unchanged after a rebuild, only `node:` imports, no write/network/subprocess. `check:all` exits 0 on a fresh `npm ci` build and stops at the first failure. Own broken copies: 17 hreflang, 20 parity, 10 key facts, each exit 1 with a named cause; harmless edits (whitespace, rewording with the same structure and digits, `&#x27;`, `&rsquo;`) pass; "cannot run" cases print one line without a stack trace. Python vs Node on 69 own inputs: same exit codes and cause sets except where Python crashes or passes wrongly (no `dist/`, no self-referencing alternate) and R11 (by design). P3: gaps by design identical to the Python originals (an emptied FAQ answer `<p></p>`, a new claim without digits and the same structure in one language, a digit moved within a page, per-section digits not compared): stated in the testing.md text; unknown entities only print a `note:`; the testing.md draft wrongly said check:seo does full JSON-LD validation (corrected); attribute-order-dependent regexes fail closed. Applied by the orchestrator: the "Pre-publish command" section, the hreflang and sitemap rows and two greps (`attestat|certificat`, `engineer`) in `docs/testing.md`. **Not applied:** the `AGENTS.md` Commands row ("| Run all the scripted pre-publish checks (in `site/`, after `npm ci` and `npm run build`) | `npm run check:all` |"): the file is the maintainer's; the Release/Ops workflow (`npm ci`, `npm run build`, `npm run check:all` before the approval step) is for the AD-005 task.
