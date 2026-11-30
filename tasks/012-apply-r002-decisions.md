# 012 — Apply the R-002 decisions to the Formazione pages (Italian and English) and llms.txt
Type: build
Depends on: R-002 decisions (chat 2026-11-30); 011 (same content files are touched by different pages: no conflict, but run sequentially)
Status: ready-for-review
Approved by maintainer: yes, for the items listed (answers in R-002); publishing still not approved

## Changes
1. Delete the FAQ "I corsi rilasciano un attestato?" and its answer in `site/src/content/it/formazione.ts`, and the English "Do the courses issue a certificate?" in `site/src/content/en/formazione.ts`; no other text may then claim or deny a certificate on any page; update FAQ counts and anything that counted them (checks, task notes).
2. Remove the negation from `site/public/llms.txt` in both blocks ("i corsi non prevedono un attestato" / "the courses do not issue a certificate") and the certificate exemption and fact-parity pair from `site/scripts/check-seo.mjs`; the check must then fail on any "attestato/certificato/certificate" in `llms.txt` (no exemption) and still pass on the built site; adjust the sentence limit only if needed (the Training line shrinks).
3. Remove "una sessione" from the Base package description (and its English equivalent "one session"); keep the group sizes.
4. NIS2: "la direttiva europea" (English "the EU directive"), wherever the gloss appears on the Italian and English Formazione and Home pages.
Out of scope: everything else; Home changes belong to task 011.

## Acceptance criteria
- Build, `npm run check` 0/0/0, `npm run check:seo` exit 0, html-validate, reciprocity script exit 0 (empty allow-list).
- `diff` of `dist/` against the pre-task build shows only the two Formazione pages, the Home pages if NIS2 appears there, and `llms.txt`; each changed string listed.
- Greps of `docs/testing.md` pass; D-038 grep: no "attestato/certificat" in `dist/` at all (`grep -rniE 'attestat|certificate' site/dist` prints only the Home certifications list, which names real third-party certifications: say exactly which lines remain and confirm each is about the maintainer's own qualifications, not about the courses).
- FAQPage structured data count equals the visible questions that are included in it.
- No price, no private data, Italian informal "tu".

## Reports
- Implementer (2026-11-30): done. Files changed: `site/src/content/it/formazione.ts`, `site/src/content/en/formazione.ts`, `site/public/llms.txt`, `site/scripts/check-seo.mjs`, and one comment in `site/src/components/FormazioneJsonLd.astro` (the comment said the visible FAQ keeps the certificate item; the filter logic is unchanged and now skips nothing). Changed strings (Italian / English):
  1. Deleted FAQ "I corsi rilasciano un attestato?" ("No, i corsi non prevedono un attestato. ...") / "Do the courses issue a certificate?" ("No, my courses do not issue a certificate. ..."). FAQ count 11 -> 10 visible on each page; the FAQPage markup holds 10 and 10 (checked from the built JSON-LD: equal to the visible questions); the only counts the checks hold are the 8 `llms.txt` bullets (unchanged); no other text counted FAQs.
  2. `llms.txt`: removed "; i corsi non prevedono un attestato" and "; the courses do not issue a certificate" (Formazione/Training line now ends "...materiali inclusi." / "...materials included."). `check-seo.mjs`: removed the `exempt` list and the `isTraining` helper (the forbidden rule `attestat|certificat|certificazion|certified` now applies to every line) and removed the fact-parity pair for the negation. Sentence limit untouched (the line only got shorter).
  3. Base package: "Una sessione. Gruppo fino a 15 persone in azienda e fino a 25 a scuola." -> "Gruppo fino a 15 persone in azienda e fino a 25 a scuola."; "One session. Groups of up to 15 people in a company and up to 25 in a school." -> "Groups of up to 15 people in a company and up to 25 in a school." Also removed the same phrase from the FAQ "Quali formati e pacchetti ci sono?" / "Which formats and packages are there?" ("Il base è una sessione per gruppi..." -> "Il base è per gruppi..."; "The base package is one session for groups..." -> "The base package is for groups...") so the page does not contradict the package card (the same decision; the maintainer may object).
  4. NIS2: "la norma UE sulla sicurezza informatica delle organizzazioni" -> "la direttiva europea sulla sicurezza informatica delle organizzazioni". English: unchanged, it already read "the EU cybersecurity directive" (no "norm" wording to replace); I did not shorten it to "the EU directive" so the English keeps the topic word. NIS2 does not appear on the Home pages.
  - Checks (in `site/`, VAT unset): build ok; `npm run check` 0/0/0; `npm run check:seo` exit 0; html-validate six pages exit 0; xmllint ok; reciprocity (empty allow-list) exit 0; parity and digit multiset on the three pairs: 0 differences. Broken-copy proofs of `check:seo` (scratchpad copies, each exit 1): the old Italian negation put back on the Formazione line; the old English negation put back on the Training line; "certificazione" added to the Home line (the exemption is gone on every line). `diff` of `dist/` against the pre-task build: only `formazione/index.html`, `en/training/index.html` and `llms.txt`.
  - D-038 grep: `grep -rniE 'attestat|certificat' site/dist` prints exactly one line, the English Home "Main certifications" list (the maintainer's own third-party certifications: Google, MIT Open Learning, DataTalksClub); the Italian Home list is headed "Certificazioni principali" and lists the same real certifications (the pattern "certificat" does not match the Italian "certificazioni"; it is the maintainer's own wording from R-001). Nothing about the courses.
  - **Conflict to decide (maintainer/orchestrator)**: the exact check of `docs/testing.md` `grep -rnE '€|euro|prezz|\bprice' site/dist/` now prints 2 lines (the Italian Formazione page, lines 1 and 2) because "direttiva **euro**pea" contains the substring "euro". It is a false positive (no price). I applied the maintainer's wording as decided and did not edit `docs/testing.md`; with the word-bounded form `'€|\beuro\b|prezz|\bprice'` the grep prints nothing. Either the grep is narrowed in `docs/testing.md` or the wording changes (for example "la direttiva UE").
  - Facts: no new fact. No price, no private data, Italian informal "tu" kept.
- Tester:
- Reviewer:

- Combined review of 009 and 011-017 (2026-11-30): Tester PASS, SEO APPROVE, GEO APPROVE, Reviewer APPROVE, no P1/P2; the reports are pasted at the end of `tasks/009-og-image.md`; open decisions in `tasks/R-009-final-end-check.md`.
