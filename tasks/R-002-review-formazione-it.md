# R-002 — Maintainer review: Italian Formazione page (task 002)
Status: decided-fix-pending
Type: review
Depends on: 002 (done, Reviewer APPROVE)
Labels: docs
Approved by maintainer: no

Opened by the orchestrator under specs.md D-040. Nothing here blocks the queue. Everything
**provisional** is already in `site/` and stays unless the maintainer rejects it in the
review session (then a fix task is opened). Nothing is published before that session.

To read the page: `cd site && npm run build && npm run preview`, then open `/formazione/`.
The exact public copy is in `site/src/content/it/formazione.ts`, `programmes.ts` and
`home.ts`; the Reviewer's full list is in the Reviewer entry of `tasks/002-formazione-page-it.md`.

## A. Copy to approve (page `/formazione/` and the Home changes)
- Head: title "Formazione informatica e AI a Brescia — Massimo Bergi" (option A, built); alternatives B "Formazione per scuole e aziende a Brescia — Massimo Bergi", C "Formazione informatica e AI per scuole e aziende a Brescia". Description (136 characters) and Open Graph texts.
- h1 "Formazione informatica e AI per scuole e aziende"; intro with the entity sentence "Sono Massimo Bergi, consulente IT e AI (intelligenza artificiale) a Brescia. Tengo quattro corsi pratici ..." (provisional, GEO); the sentence "Ho insegnato per due anni in enti di formazione: spiego le cose con parole semplici e con esempi concreti." (the second half is a style commitment, not a fact).
- Section texts: programmes (labels and four cards), formats and packages, call to action, FAQ.
- Home changes only: Hero "Scopri la formazione" and the new preview link "Vedi programmi e pacchetti" now go to `/formazione/`; header "Formazione" links to the page; the AI avanzata prerequisite now reads "qualche nozione di base" on Home and page (alternative: restore "qualche nozione").

## B. Decisions taken provisionally (ask one at a time in the review session)
- **D-A Certificate FAQ vs D-038 (Reviewer P2).** Built: keep the question "I corsi rilasciano un attestato?" with the answer "No, i corsi non prevedono un attestato. Sono pratici e i materiali sono inclusi in tutti i pacchetti.", kept out of the JSON-LD. Strict alternative: delete the question (a one-item deletion).
- **D-B "Base: una sessione".** The facts say the base package is "una sessione", next to durations of 8 or 16 ore: an assistant could read a contradiction. What does it mean (one meeting, or the whole programme in one block)? Built: verbatim, unexplained.
- **D-C Request behaviour while the form is not live (P1).** Built: main button to `/#contatti`; each programme card "Richiedi questo programma" is a `mailto:` with the programme in the subject (opens the visitor's mail app, nothing on a device without one). Alternatives: everything to `/#contatti`, or `mailto:` only. When the form exists both point to it with the programme pre-filled (D-036).
- **D-D FAQ size.** Built: 11 visible questions (10 in markup). Alternative: back to 8 by removing "Chi tiene i corsi?", "Fai formazione informatica alle scuole di Brescia?" and "C'è un corso di sicurezza informatica per i dipendenti?". The compliance question ("il corso AI base soddisfa l'obbligo dell'AI Act?") is deliberately not answered.
- **D-E Glosses** (interpretations or simplifications; keep, shorten or drop each): ATA "(amministrativo, tecnico e ausiliario)"; "ordine digitale: tenere in ordine i tuoi file e le tue cartelle"; "workshop = un incontro pratico"; "affiancamento = ti affianco mentre lavori"; NIS2 "la norma UE" (it is a directive: "direttiva" is more exact); AI Act art. 4 gloss "...che chiede alle organizzazioni di far acquisire competenze di base sull'AI a chi la usa" (no claim that the course satisfies the obligation); n8n/Make, RAG, API, "modelli locali ... sui tuoi computer" (alternative "sui tuoi sistemi").
- **D-F Wording forced by the greps:** "supporto tramite email" (facts: "via email") and "integrazione con API" (facts: "via API"), because the task grep rejects the word "via".
- **D-G Package titles** "Pacchetto Base / Completo / Personalizzato" (SEO proposal) vs "Base / Completo / Personalizzato".
- **D-H Structured data:** Course x4 (provider = your Person node, no offers, no price), a minimal Person with `jobTitle`, FAQPage with `author` (no Google rich result expected; remove if you prefer), `timeRequired` as ISO hours (PT8H, PT4H, PT8H, PT16H). No Service, no EducationalOrganization (it would claim more than the facts). The certificate FAQ stays out of the markup unless you rule otherwise in D-A.
- **D-I Travel:** the FAQ says only "scrivimi e ne parliamo" for in-person outside Brescia e provincia, no refund and no daily fee (the figures are not public). Alternative: state the rule without figures.
- **D-J Preview link label** "Vedi programmi e pacchetti" (alternative "Tutti i dettagli sui corsi").

## C. Open items (not part of this task)
- English page, switcher, reciprocal hreflang (task 004); `jobTitle` must move from the component to the content first.
- Privacy page and the Partita IVA in the footer (task 003).
- `sitemap.xml`, `robots.txt`, `llms.txt` listing `/formazione/` (task 005); "ultimo aggiornamento" date with the publish.
- Contact form and pre-fill (D-017, AD-003); Open Graph image; Node >= 22.23.4 and Astro 7 (task 006).
- Still open from R-001: D1 (Esperienza wording), D2, D5, D6, D8.
- Not verified by anyone: Firefox, Safari, a screen reader, `mailto:` in real mail apps.

## Maintainer decisions (review session, 2026-11-30, chat answers one at a time)
A: title option A kept; intro sentences (entity sentence and the style commitment) kept; the AI avanzata prerequisite stays "qualche nozione di base"; section texts (cards, formats and packages, call to action, other FAQ) approved with the changes below.
- **D-A changed: the FAQ "I corsi rilasciano un attestato?" is DELETED** on both language pages (the word "attestato"/"certificate" as a negation then disappears from the pages). Consequences: remove the same negation from `site/public/llms.txt` (both blocks) and the exemption from `scripts/check-seo.mjs`; this answers R-005 Q1 and R-007 Q3; the FAQPage markup follows (it was not in it); check D-038 greps still pass.
- **D-B changed: "una sessione" is removed** from the Base package description (keep the group sizes: up to 15 people in azienda, 25 a scuola).
- D-C kept (main button to `/#contatti`; cards with `mailto:` and the programme in the subject until the form exists).
- D-D: all remaining FAQ kept (10 visible after the deletion).
- **D-E changed: NIS2 is called "la direttiva europea"** instead of "la norma UE"; all other glosses kept.
- D-F, D-G kept ("tramite email", "integrazione con API", "Pacchetto Base / Completo / Personalizzato").
- D-H kept (Course x4, minimal Person, FAQPage, `timeRequired`).
- D-I kept (generic "scrivimi e ne parliamo").
- D-J kept ("Vedi programmi e pacchetti").
Status: decided; fix task 012 (Italian and English mirror).
