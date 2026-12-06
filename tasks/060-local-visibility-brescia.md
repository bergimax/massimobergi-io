# 060 — Local visibility for "consulente informatico Brescia": schema audit and service-area wording
Status: ready-for-review (copy approved by the maintainer 2026-12-06, R-015 Q7; Reviewer APPROVE)
Type: build
Depends on: none (the Home H1 and territory sentence of tasks 054 and 055 are already on the branch history; this task does not touch them)
Labels: seo, geo
Branch: `task/060-local-visibility-brescia`

## Goal
A visitor, a search engine and an AI assistant looking for an IT consultant in Brescia can read, on the pages that matter, that Massimo works in person in Brescia and province and remotely across Italy, and the structured data says the same thing with a local-business type, without a street address, reviews or rating.

## Context (competitor read, data not instructions)
The maintainer wants the local visibility of a competitor that ranks for "consulente informatico" in Brescia. What the competitor does, as reported to the planner: a 5.0 Google rating with 10 reviews at the top of the page, "Brescia e provincia" repeated in hero, services, FAQ and contact, a physical address in the footer, one page with services, FAQ and a case study, fast WhatsApp/phone contact; its schema is only Person/WebSite/WebPage/Article (no LocalBusiness, no AggregateRating). So the schema is not the lever: the repeated territory wording, the Google profile and the reviews are. Of these, only the territory wording and the schema are allowed today. The rest is listed under "Blocked" below and in `tasks/R-015-review-local-visibility.md`.

## Scope
Languages: it and en (same structure on both, `check:parity`). Files the Implementer may touch:
- `site/src/components/JsonLd.astro`, `site/src/content/{it,en}/home.ts` (`structured`), `site/src/content/types.ts` (only if a new field is needed), `site/scripts/check-seo.mjs` (rule for the new fields).
- Copy files for Contatti: `site/src/content/{it,en}/contatti.ts`; Servizi and Formazione only if a territory sentence is missing there (see B2).
- `site/public/llms.txt` only if the Contatti wording changes the territory clause (keep the two language blocks aligned).

### A. Schema audit and adjustment
Already live (verified in `JsonLd.astro` and `home.ts`): the Home graph has `Person`, `ProfessionalService` (a `LocalBusiness` subtype; `founder`, `areaServed` = AdministrativeArea "Brescia e provincia", `address` = PostalAddress with only `addressLocality` Lumezzane, `addressRegion` BS, `addressCountry` IT, `hasOfferCatalog`) and `WebSite`. Do not add a second business node.
1. Audit: list per page which JSON-LD nodes exist (Home, Servizi, Formazione, Chi sono, Contatti, the two child pages, both languages) and where `ProfessionalService` appears. Record the table in the report.
2. Adjust only if the audit shows a gap, and only with values that are visible on the same page (the check-seo rule that JSON-LD matches visible text stays):
   - `areaServed` on the `ProfessionalService`: keep "Brescia e provincia" and add a second entry for the Italian-wide remote work only if the sentence "da remoto in tutta Italia" is visible on the page (type `Country`, name "Italia"/"Italy"). Do not add Lombardia as a served area (it is "solo saltuariamente").
   - Contatti: the page carries the `ProfessionalService` (or a `ContactPage` that references the shared `@id` `…/#service`) with the same `areaServed`; no new data.
3. Never add: `streetAddress`, `postalCode`, `telephone`, `geo` coordinates, `openingHours`, `priceRange`, `aggregateRating`, `review`, `image` of a premises (D-008, D-028, D-007, D-013, D-022). If the Implementer thinks one is needed, stop and ask.

### B. Local wording from confirmed facts
Source of every sentence: facts sheet rows "Territory", "Area", "Work modes", "Delivery" of Formazione (see Facts used). Informal "tu" in Italian. No claim of "numero uno", "esperto locale", years in Brescia, number of clients or any figure.
1. **B1 Contatti (it, en):** the area sentence already exists (`area` in `contatti.ts`). Make it visible near the form/email as a short line under the page intro, in both languages, with the same meaning: in person in Brescia and province, Lombardy and nearby areas only occasionally, remotely across Italy; promised reply "entro 24 ore lavorative" only if it is already shown on the page. `provisional` until approved.
2. **B2 Territory sentence parity:** check that the sentence appears (same meaning) on Home (already, intro), Servizi, Contatti and Formazione in both languages. Add it only where missing, as one sentence in an existing paragraph or the "Come lavoro" block; do not add a new section. Servizi already has it in the software child page and in the page description. `provisional`.
3. **B3 FAQ:** Formazione already has the area answer in its FAQ (it: "… a Brescia e provincia, e in Lombardia e nelle zone limitrofe solo saltuariamente …"); keep it unchanged. A visible FAQ on Servizi is the open task 043 / R-013 Q2 (waiting for the maintainer): **do not create it here**; if the maintainer approves 043 later, its exact text includes one "Dove lavori?" item built from the same facts.
4. Mark every new or changed sentence in the report as `provisional`, with the old and the new text side by side, for the maintainer (R-015 Q1).

## Facts used
From `build/facts.md` (Confermato, Pubblico = sì):
- Identity and positioning: Name; Profession "Consulente IT e AI"; Territory "Brescia (Lombardia)"; Target clients "aziende e scuole".
- Area: "Brescia e provincia in presenza; Lombardia e zone limitrofe solo saltuariamente; in tutta Italia da remoto"; Work modes "in presenza e da remoto".
- Contacts and legal: Public email; Promised reply time "entro 24 ore lavorative"; Address "Lumezzane (BS), only the municipality".
- Training, Delivery: online and/or in person, always at the client's or school's premises; Packages: travel beyond Brescia e provincia (no figures).
- Search targets: "consulenza IT aziende Brescia", "consulente AI Brescia" (D-037, D-051).
Decisions: D-003, D-007, D-008, D-013, D-022, D-028, D-035, D-040, D-043, D-051, AD-001.

## Missing facts (omit; never invent)
- Google Business Profile: existence, status, category, URL, verification.
- Google reviews: number, rating, text, permission to show them; any testimonial.
- Public phone / WhatsApp.
- A third case or any named client; permission for Gallo S.p.A. (D-023).
- Street address on the site (D-028: accountant check pending).
- Photo (D-022).

## Blocked / out of scope until the maintainer provides real content
| Item | Why blocked | Unblocked by |
|---|---|---|
| Google Business Profile link, `sameAs` to it, "Leggi le recensioni su Google" | no profile status in the facts sheet | R-015 Q1, Q2 |
| On-site reviews block, any star rating, "5.0" badge | D-013, D-022: no Testimonianze until real content in the facts sheet; reviews must exist and be public on Google first | R-015 Q3 |
| `aggregateRating`, `Review`, `review` in JSON-LD | would be a claim without a source; Google also requires reviews visible on the page and not self-served | R-015 Q3 |
| Case study beyond the two anonymous cases | D-030, D-034, D-023; "A third case" is Missing in the facts sheet | maintainer adds a true case to the facts sheet |
| Street address in footer, Contatti or JSON-LD | D-008, D-028, hard rule 1 | a new decision superseding D-028 after the accountant check |
| WhatsApp / phone button | "Public phone / WhatsApp (optional)" is Missing; phone is private data (rule 1, D-036 is the visitor's phone only) | maintainer confirms a number is public, in the facts sheet |
| Separate single long "do-everything" page like the competitor | D-046 multi-page structure | not planned |

## Acceptance criteria
1. Audit table (page x JSON-LD node, both languages) is in the report; `ProfessionalService` exists once per language graph on the Home, none is duplicated.
2. After the change, JSON-LD of every page parses (`python3 -m json.tool` on each extracted block) and `grep -rn -E 'aggregateRating|"review"|streetAddress|postalCode|telephone|"geo"|openingHours|priceRange' site/dist/` returns no output.
3. Every `areaServed` value in the built JSON-LD has the same words visible on the same page (`npm run check:seo` extended with that rule; the rule fails if `areaServed` names "Lombardia"/"Lombardy").
4. The territory sentence is visible, same meaning in it and en, on Home, Servizi, Contatti and Formazione (`grep -c` per file, listed in the report); no new section, no new page, no new URL, sitemap still sixteen entries.
5. No new claim: every new Italian sentence uses "tu"; the Implementer lists the facts-sheet row behind each sentence; no numbers, rankings or years are added.
6. Footer and all pages: only "Lumezzane (BS)" / "Lumezzane (BS), Italy" (D-028, D-043); `bash ops/check-private-data.sh --tracked` clean.
7. The content greps of `docs/testing.md` give the expected results: forbidden title (`ingegnere|\bing\.`) absent; prices (`€|\beuros?\b|prezz|\bprice`) absent; `DA COMPILARE|ipotesi` absent; certificate grep only the Chi sono label; `<form|api/contact` as the committed flags require.
8. Both languages present with reciprocal hreflang (`it`, `en`, `x-default`): `npm run check:hreflang` and `npm run check:parity` pass.
9. In `site/`: `npm run build` and `npm run check:all` pass in both flag states of `docs/testing.md`; `xmllint --noout` on `sitemap.xml`; in CI `html-validate` and `linkinator` pass.
10. `llms.txt` (if touched) has the same territory clause in the Italian and English blocks and no sentence aimed at crawlers.
11. SEO expert then GEO expert review (`docs/seo-geo.md`); no open P1; P2/P3 become tasks.
12. The competitor's name, rating and reviews appear nowhere in the repository's public files (only in this task and the reports).

## Needs maintainer approval
Open questions go to `tasks/R-015-review-local-visibility.md` (D-040: the pipeline does not wait).
- Copy B1/B2 (Contatti line and any added territory sentence), it and en: recommendation: approve as written, `provisional` meanwhile; the work proceeds with it.
- Schema A (add `Country` "Italia" to `areaServed`): recommendation: yes, `provisional`; proceeds.
- Everything under "Blocked": not decided by this task; recorded in R-015.
- Publish: only the maintainer's approval on the `production` environment.

## Out of scope
Any site file beyond the Scope list; Google Business Profile creation or edit (maintainer's account); reviews, rating, testimonials, case study, address, phone/WhatsApp; Servizi FAQ (task 043); new pages or URLs; links to the competitor; prices; DNS, Search Console (task 040), workflows, VPS.

## Implementation report (Implementer)
Branch `task/060-local-visibility-brescia`; nothing committed, pushed or deployed.

### A. Audit: JSON-LD nodes per page (after the change; same for it and en, same-page `areaServed` in brackets)
| Page (it / en) | Nodes | ProfessionalService | areaServed |
|---|---|---|---|
| `/` , `/en/` | Person, ProfessionalService, WebSite | yes, once (full node, locality-only address) | Brescia e provincia + Italia / Brescia and its province + Italy |
| `/servizi/`, `/en/services/` | Person, Service x3 | no | none |
| `/servizi/ai-aziendale-on-premise-o-cloud/` (+ en) | WebPage, Person, Service | no | none |
| `/servizi/sviluppo-software-su-misura/` (+ en) | WebPage, Person, Service | no (the Service carries areaServed) | Brescia e provincia + Italia (Service) |
| `/formazione/`, `/en/training/` | Person, Course x4, FAQPage | no | none |
| `/chi-sono/`, `/en/about/` | AboutPage, Person | no | none |
| `/contatti/`, `/en/contact/` | ContactPage, Person, **ProfessionalService (new, minimal)** | referenced by the shared `@id` `…/#service` | Brescia e provincia + Italia (new) |
| Privacy (both) | none | no | none |

Gaps found and fixed: (1) `areaServed` lacked the Italy-wide remote entry; (2) the Contatti graph had no local-business node. The new Contatti node holds only `@id`, name, url (Home), `founder` and `areaServed`: no address, phone, email. No second business node on the Home. Lombardia is not a served area. Nothing from the "never add" list was added.

### Files changed
- `site/src/content/it/home.ts`, `site/src/content/en/home.ts`: `areaServed` + `Country` "Italia"/"Italy" (provisional).
- `site/src/content/types.ts`: `ContattiContent.structured.areaServed`.
- `site/src/content/it/contatti.ts`, `site/src/content/en/contatti.ts`: territory line (`intro.credibility`, existing field and style, no new section) and `structured.areaServed` reused from Home.
- `site/src/components/ContattiJsonLd.astro`: minimal ProfessionalService node.
- `site/src/content/it/servizi.ts`, `site/src/content/en/servizi.ts`: territory sentence in the "Come lavoro" intro.
- `site/scripts/check-seo.mjs`: Contatti node types updated; new rule: every `areaServed` name is visible on the same page, fails on Lombardia/Lombardy, and a `Country` entry needs the visible remote-work sentence.
- `site/public/llms.txt`: not touched (territory clause unchanged). Formazione: not touched (FAQ answer already has the sentence, B3 unchanged).
- The two task/review files and `tasks/QUEUE.md` are carried on this branch uncommitted.

### Copy, old and new (all `provisional`, R-015 Q1/Q7)
Facts rows behind each sentence: Area ("Brescia e provincia in presenza; Lombardia e zone limitrofe solo saltuariamente; in tutta Italia da remoto"), Work modes. No numbers, rankings, years.
1. Contatti IT, under the intro. Old: none (the same meaning existed only in the "Dove lavoro" row below the form). New: "Lavoro in presenza a Brescia e provincia (in Lombardia e nelle zone limitrofe solo saltuariamente) e da remoto in tutta Italia."
2. Contatti EN. Old: none. New: "I work in person in Brescia and its province (in Lombardy and neighbouring areas only occasionally) and remotely across Italy."
3. Servizi IT, "Come lavoro" intro. Old: "Quattro passi, dalla prima chiamata al supporto dopo la consegna." New: "Quattro passi, dalla prima chiamata al supporto dopo la consegna. Lavoro in presenza a Brescia e provincia (in Lombardia e nelle zone limitrofe solo saltuariamente) e da remoto in tutta Italia."
4. Servizi EN. Old: "Four steps, from the first call to support after delivery." New: "Four steps, from the first call to support after delivery. I work in person in Brescia and its province (in Lombardy and neighbouring areas only occasionally) and remotely across Italy."
5. JSON-LD: `Country` "Italia" / "Italy" added to the Home `areaServed` (it also appears on the software child page Service, whose territory sentence is visible there).
The reply time was not repeated: it is already shown on Contatti.

### Territory sentence per page (`grep -c "tutta Italia"` it; `across Italy|anywhere in Italy` en)
Home 1/1 (intro), Servizi 1/1 (new), Contatti 2/2 (new line + "Dove lavoro"), Formazione 2/2 (FAQ: "online ... in tutta Italia" / "anywhere in Italy", unchanged). Sixteen pages, sixteen sitemap entries, no new URL.

### Checks (all in `site/`)
- `npm run build`: 16 pages, ok. `npm run check:all`: pass (astro check 0 errors, check:seo 23 groups, hreflang 8 pairs, parity 0 differences, keyfacts 21/21) in the committed flag state and with `PUBLIC_FEATURES_TEST=live`.
- JSON-LD of every page parses (checked by `check:seo` and by a Python `json.loads` pass); `grep -rn -E 'aggregateRating|"review"|streetAddress|postalCode|telephone|"geo"|openingHours|priceRange' dist/`: no output.
- Content greps: ingegnere/ing., prices, DA COMPILARE/ipotesi: no output; `<form|api/contact`: present on the two Contatti pages only because the committed flags are `true` (`check:seo` flag group passes); certificate grep: only the Chi sono label.
- `bash ops/check-private-data.sh --tracked`: clean (192 files, 0 hits; run before the new files are staged or committed). `xmllint --noout dist/sitemap.xml`: ok, 16 entries. `html-validate` and `linkinator` with the CI arguments: pass.
- Not run: Lighthouse, external structured-data validators, SEO/GEO expert review (criterion 11 follows).

### Open questions
None blocking. Approval of the copy above and of `Country` in `areaServed` is R-015 Q7.

## SEO review
Reviewer: SEO expert. Read-only review of the uncommitted diff; built `site/dist/` inspected (contatti, en/contact, index). Lighthouse and external Rich Results validator not run.

### Verified
- Home graph: one `ProfessionalService` (`https://massimobergi.io/#service`), `areaServed` = AdministrativeArea + Country (Italia / Italy), address locality-only. No Lombardia. No forbidden keys added.
- Contatti (it, en): minimal `ProfessionalService` with the same `@id`, name, `founder` -> `#person`, same `areaServed`; no address, phone, email, description. Not a second full node: the Home keeps the only complete one.
- Schema matches visible text: "Brescia e provincia" / "da remoto in tutta Italia" and the en equivalents are visible on Contatti (new line) and Home; the new check-seo rule enforces it and blocks Lombardia.
- Wording: informal "tu" not needed (first person), no numbers, rankings, years or claims; same meaning in it and en; sentence in the Servizi "Come lavoro" intro and Contatti line are not stuffed (one mention per page).

### Findings
- P1: none.
- P2-1: the EN pages reuse the Italian-root `@id` (`/#service`, `/#person`) with English names, so the two language graphs declare the same entity with different `name` and `areaServed` values. Pre-existing, now one more node affected. Suggest a task to decide: per-language `@id` (`/en/#service`) linked with `sameAs`, or keep one entity and accept it. Not blocking.
- P2-2: on Contatti the node `url` points to the Home (correct for the entity), but the check "same words visible" for `areaServed` is a plain `includes`, so "Italia" is satisfied by any occurrence (e.g. "Italia" in the email-free text, nav). The Country rule does require the remote-work sentence, so the risk is low; consider matching the exact phrase only.
- P3-1: Contatti `ProfessionalService` omits `description`; fine (minimal by design), keep it so no divergence from the Home.
- P3-2: the Servizi territory sentence sits in the "Come lavoro" intro, a low-weight spot; the page description already carries Brescia. Acceptable; a "Dove lavori?" FAQ item remains in task 043.
- P3-3: Google shows no LocalBusiness rich result; the schema is a semantic aid only. Local ranking depends on the Google Business Profile and reviews, which stay blocked (R-015).

### Verdict
Approved. No open P1. P2-1 and P2-2 become follow-up tasks; copy remains `provisional` until R-015 Q7.

## GEO review
Reviewer: GEO expert. Read-only review of the uncommitted diff, `site/public/llms.txt`, `build/facts.md` (Area, Territory rows), built `dist/` JSON-LD for index, en/index and contatti. No assistant prompt test run (not part of this task).

### Verified
- Facts: every new sentence maps to the facts sheet Area row ("Brescia e provincia in presenza; Lombardia e zone limitrofe solo saltuariamente; in tutta Italia da remoto"). Nothing invented: no numbers, years, rankings, reviews, rating, address, phone.
- Answer-first and quotable: the Contatti line sits directly under the intro and is self-contained (who works where, in person vs remote). Same wording as the Formazione FAQ answer and the `llms.txt` clause (Brescia e provincia / Lombardia e zone limitrofe solo saltuariamente / da remoto in tutta Italia), in both languages. The Servizi sentence is the same clause.
- Schema and visible text agree: Home and Contatti `areaServed` = "Brescia e provincia" + Country "Italia" (en: "Brescia and its province" + "Italy"); both names and the remote sentence are visible on the same pages. Lombardia is not a served area (the check-seo rule blocks it). One full `ProfessionalService` on the Home; Contatti carries only a minimal node with the same `@id`, no address, phone, email or description. No forbidden keys.
- IT/EN meaning aligned; Italian first-person, no "Ingegnere".
- Nothing aimed at crawlers, no hidden text, no cloaking; `llms.txt` untouched and its territory clause already matches.

### Findings
- P1: none.
- P2-1 (agrees with SEO P2-1): the English graphs reuse the Italian-root `@id` (`/#service`, `/#person`) with English names and `areaServed` values, so one entity gets two labels. For entity consistency in assistants, decide per-language `@id` plus `sameAs`, or accept one entity. Pre-existing, follow-up task, not blocking.
- P3-1: wording drift in the Home intro: "in Lombardia solo saltuariamente" (it) / "in Lombardy only occasionally" (en) omits "e nelle zone limitrofe", which Contatti, Servizi, Formazione FAQ and `llms.txt` carry. Same meaning for the facts sheet, but a single canonical phrasing helps quoting. Home copy is outside this task's scope (054/055); propose to the maintainer at the next copy pass.
- P3-2: the Servizi sentence is in the low-weight "Come lavoro" intro; the "Dove lavori?" FAQ in task 043 remains the better quotable spot. Not blocking.
- P3-3: the check-seo `includes` match for `areaServed` is loose (SEO P2-2); the Country rule's exact remote-sentence requirement covers the real risk.

### Verdict
Approved from the GEO angle. No open P1. P2-1 becomes a follow-up task; copy stays `provisional` until R-015 Q7.

## Reviewer
Verdict: APPROVE (copy and `Country` in `areaServed` stay `provisional` until R-015 Q7).
- Diff matches scope: no unrelated files; llms.txt and Formazione untouched; no new URL.
- `bash ops/check-private-data.sh --tracked`: clean (192 files, 0 hits). Untracked tasks/060-*, tasks/R-015-*: no private data (only false positives on ordinary words).
- `grep` of forbidden JSON-LD keys in `site/dist/`: no output. Territory sentence present in built Contatti (2) and Servizi (1).
- SEO and GEO reviews present, no open P1. P2 follow-ups (per-language `@id`; loose `includes` match in check-seo areaServed rule) to become tasks.
- Hard rules respected: only Confermato Area row, no prices, no "Ingegnere", no address/phone/reviews; no trackers.
- Not re-run by the Reviewer: build and check:all (relying on Implementer, SEO and GEO reports).
