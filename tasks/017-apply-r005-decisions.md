# 017 — Apply the R-005 decisions to llms.txt (territory, place, cases wording)
Type: seo
Depends on: R-005 decisions (chat 2026-11-30); runs after 012 (removes the certificate negation) and 014 (adds the course-language clause), because all three edit `site/public/llms.txt` and `scripts/check-seo.mjs`
Status: ready-for-review
Approved by maintainer: yes, for the items listed; publishing not approved

## Changes (both language blocks, equivalent facts)
1. Add the territory: IT "...e nelle zone limitrofe solo saltuariamente" attached to the existing territory sentence (Brescia e provincia in presenza, Lombardia e zone limitrofe solo saltuariamente, da remoto in tutta Italia); EN "in Lombardy and neighbouring areas only occasionally".
2. Place: IT "a Lumezzane, in provincia di Brescia, Italia"; EN "in Lumezzane, in the province of Brescia, Italy" in the summary sentences (no other change to the intro).
3. Home line: "casi descritti senza nomi di clienti" (EN "projects described without client names") in place of "casi anonimi"/"anonymous cases".
4. Update `scripts/check-seo.mjs` token pairs and fact-parity pairs for items 1-3 (territory, place, cases wording; the Home tokens "Brescia"/"Lumezzane" must still be found on the built Homes).
Not in scope: anything else.

## Acceptance criteria
- Build, check 0/0/0, check:seo exit 0 (and exit 1 on scratchpad copies broken in at least: a missing territory clause in one language, "casi anonimi" back, an invented place); `diff` of `dist/` limited to `llms.txt`; `llms.txt` has only the digit "24", no price, no certificate wording, third person; URLs equal the sitemap.
- Every changed string listed in both languages; the Home keeps saying what the facts say.

## Reports
- Implementer (2026-11-30): done. Files changed: `site/public/llms.txt`, `site/scripts/check-seo.mjs` only. Changed strings (Italian / English):
  1. Territory, in the summary sentence: "Lavora in presenza a Brescia e provincia e da remoto in tutta Italia." -> "Lavora in presenza a Brescia e provincia, in Lombardia e nelle zone limitrofe solo saltuariamente, e da remoto in tutta Italia." / "He works in person in Brescia and its province and remotely across Italy." -> "He works in person in Brescia and its province, in Lombardy and neighbouring areas only occasionally, and remotely across Italy." (the comma before "e da remoto" avoids reading "saltuariamente e da remoto" as one phrase).
  2. Place, in the summary sentence: "consulente IT e AI freelance di Brescia (Lumezzane): consulenza..." -> "consulente IT e AI freelance a Lumezzane, in provincia di Brescia, Italia: consulenza..." / "freelance IT and AI consultant in Brescia (Lumezzane), Italy: consulting..." -> "freelance IT and AI consultant in Lumezzane, in the province of Brescia, Italy: consulting...". The rest of the intro is unchanged.
  3. Home line: "casi anonimi" -> "casi descritti senza nomi di clienti" / "anonymous cases" -> "projects described without client names".
  4. `check-seo.mjs`: the place pair now `/a Lumezzane, in provincia di Brescia, Italia/` <-> `/in Lumezzane, in the province of Brescia, Italy/`; new territory pair `/in Lombardia e nelle zone limitrofe solo saltuariamente/` <-> `/in Lombardy and neighbouring areas only occasionally/`; the cases pair `/casi descritti senza nomi di clienti/` <-> `/projects described without client names/`; the Home tokens now also require "Brescia" and "Lumezzane" and the territory phrase ("solo saltuariamente" / "only occasionally") on the built Homes.
  - Checks (in `site/`, VAT unset): build ok; `npm run check` 0/0/0; `npm run check:seo` exit 0; html-validate six pages exit 0; xmllint ok; reciprocity exit 0; parity/digit multiset on the three pairs: 0 differences. Broken-copy proofs of `check:seo` (scratchpad, each exit 1): the territory clause removed from the Italian block; removed from the English block; "casi anonimi" put back; "anonymous cases" put back; an invented place ("in provincia di Bergamo"); the old English place "Brescia (Lumezzane), Italy" put back; "Lumezzane" removed from the built Italian Home. `diff` of `dist/` against the pre-task build: only `llms.txt`. `llms.txt`: 6 internal URLs equal to the sitemap `<loc>` set; digits outside URLs only the two "24"; no price, no certificate wording, third person, sentences within the 45-word limit.
- Tester:
- Reviewer:

### Final checks after tasks 011-017 (Implementer, 2026-11-30)
- Lighthouse 13 on `astro preview` of the final `dist/`: `/`, `/en/training/`, `/privacy/`, mobile and desktop: 100 / 100 / 100 / 100 (performance, accessibility, best practices, SEO).
- `docs/testing.md` greps on `site/dist/`: "ingegnere|ing." none; placeholders none; prices: `'€|euro|prezz|\bprice'` prints 4 matches, all "europea" inside "la direttiva europea" (NIS2) and "la legge europea" (GDPR) on `/formazione/` (false positive, see task 012); word-bounded `'€|\beuro\b|prezz|\bprice'` prints nothing.
- `grep -rniE 'metropolitana|emergenza|metro|gallo|cesvip|tedoldi|ciao@' site/dist site/src`: no output. Private-data patterns (+39, tel:, 11 digits, PEC, piva, fiscal-code shape): only the labels `vatLabel: 'Partita IVA'`, a comment in `site.ts` and the check script's own regex; no value anywhere; the VAT variable was unset for every build.
- `grep -rniE 'attestat|certificat' site/dist`: exactly one match, the English Home list "Main certifications" (Google Prompting Essentials, Use AI Responsibly, IT Automation with Python, Architecting with Google Kubernetes Engine; MIT Open Learning Machine Learning with Python; DataTalksClub Machine Learning Zoomcamp: the maintainer's own third-party certifications). The Italian Home has the same list under "Certificazioni principali" (the pattern "certificat" does not match "certificazioni"). Nothing about the courses on any page or in `llms.txt`.
- JSON-LD parses on the four pages that have it (Home pair: Person, ProfessionalService with `hasOfferCatalog` "Servizi e formazione"/"Services and training", WebSite; Formazione pair: Person, 4 Course with `inLanguage` "it", FAQPage with 10 questions = 10 visible); the Privacy pages have none.
- Repository root has no `package.json` and no `node_modules`.

- Combined review of 009 and 011-017 (2026-11-30): Tester PASS, SEO APPROVE, GEO APPROVE, Reviewer APPROVE, no P1/P2; the reports are pasted at the end of `tasks/009-og-image.md`; open decisions in `tasks/R-009-final-end-check.md`.
