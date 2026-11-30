# 011 — Apply the R-001 decisions to the Home (Italian and English)
Type: build
Depends on: R-001 decisions (chat 2026-11-30), 006 reviewed
Status: ready-for-review
Approved by maintainer: yes, for the items listed (answers in R-001); publishing still not approved

## Goal
Apply the maintainer's changes from `tasks/R-001-review-home-it.md` to `site/src/content/it/home.ts` and mirror them in `site/src/content/en/home.ts` (same facts, English wording), without touching anything else.

## Changes
1. Label above the certifications: "Certificazioni principali" (EN: "Main certifications").
2. Esperienza line: "Oltre 10 anni di esperienza tecnica. Dal 2014 al 2025 sono stato Senior Technical Specialist: coordinamento di squadre e manutenzione di sistemi tecnologici complessi (controllo, reti, comunicazione)." (EN equivalent; employer never named.)
3. "Preventivo gratuito" / "Free quote" on Implementazione AI as well (all three services); the facts sheet is `build/facts.md`: the maintainer updates it, do not edit it.
4. `hasOfferCatalog` name: "Servizi e formazione" (EN "Services and training").
5. Hero button "Scopri la formazione" and the training call link to `/formazione/` (EN `/en/training/`); "Parliamone" stays on the Home contact section.
6. Short parenthetical glosses (plain Italian, informal tone not needed in glosses, no new claims) for IFTS, API, SQL, Linux, "AI generativa", "modelli locali", "Machine learning" (and the English equivalents where the English page uses the term); check D-035 and the facts only.
Not in scope: anything else on the Home, other pages, JSON-LD beyond item 4.

## Acceptance criteria
- Only `home.ts` (it and en) and, if a content type needs it, `types.ts` change; build, `npm run check` 0/0/0, `npm run check:seo` exit 0, html-validate, reciprocity script exit 0.
- `diff` of `dist/` against the pre-task build shows only the Home pages (it and en) and `llms.txt` unchanged; every changed string is listed.
- No price, no employer name, no "Ingegnere", informal "tu" in Italian copy, content only from `build/facts.md` plus the maintainer's decisions above.
- `llms.txt` re-sync rule: check whether the Home line wording needs a change (free quote is not in `llms.txt`; confirm).
- Sitemap and hreflang untouched.

## Reports
- Implementer (2026-11-30): done. Files changed: `site/src/content/it/home.ts`, `site/src/content/en/home.ts` (no type change: `structured.catalogName` already existed). Italian -> English changed strings:
  1. Certifications label: "Certificazioni principali" -> "Main certifications".
  2. Experience: "...Senior Technical Specialist: coordinamento di squadre e manutenzione di sistemi tecnologici complessi (controllo, reti, comunicazione)." -> "...Senior Technical Specialist: team coordination and maintenance of complex technology systems (control, networks, communication)."
  3. "Preventivo gratuito." / "Free quote." added to Implementazione AI / AI implementation (now all three services).
  4. JSON-LD `hasOfferCatalog.name`: "Servizi e formazione" / "Services and training" (the Italian one was the h2 "Servizi per le aziende").
  5. Links: the training preview call "Richiedi il programma e il preventivo" -> `/formazione/` (EN `/en/training/`); the hero button "Scopri la formazione" already pointed to `/formazione/` since task 002 (EN `/en/training/`); "Parliamone" unchanged on `#contatti`.
  6. Glosses proposed (maintainer's end check): IT/EN
     - API (first use, services): "API: i collegamenti che permettono a programmi diversi di scambiarsi dati" / "API: the connections that let different programs exchange data"; the same wording after "integrazioni con API" in the AI avanzata preview (as already on the Formazione pages).
     - SQL (services): "database SQL: archivi di dati organizzati in tabelle" / "SQL databases: data stores organised in tables"; and in the skills note "SQL: il linguaggio per leggere e gestire i dati archiviati in tabelle" / "SQL: the language for reading and managing data stored in tables".
     - Linux (skills note): "Linux: un sistema operativo molto usato sui server" / "Linux: an operating system widely used on servers".
     - Machine learning (skills note): "Machine learning: programmi che imparano dai dati invece di seguire solo regole scritte a mano" / "Machine learning: programs that learn from data instead of only following hand-written rules". The note is now one paragraph with four glosses (the skill chips stay unchanged, so JSON-LD `knowsAbout` is unchanged).
     - IFTS (Docenza): "2 anni come docente per enti di formazione, nei corsi IFTS di sviluppo software (corsi di formazione tecnica che si fanno dopo il diploma)." / "2 years as a teacher for training organisations, on IFTS software development courses (technical training courses taken after secondary school)."
     - AI generativa: "(l'intelligenza artificiale che crea testi, immagini e altri contenuti a partire da una richiesta)" / "(artificial intelligence that creates text, images and other content from a request)" (same wording as on the Formazione pages).
     - modelli locali: "(modelli AI che girano sui computer di chi li usa, senza mandare i dati a servizi esterni)" / "(AI models that run on the computers of the people who use them, without sending the data to outside services)".
  - Commands (in `site/`, VAT variable unset): `npm run build` ok (6 pages); `npm run check` 0/0/0; `npm run check:seo` exit 0 (script unchanged by this task); html-validate on the six pages exit 0; `xmllint --noout dist/sitemap.xml` ok; reciprocity script (empty allow-list) exit 0; structure-parity and digit-multiset script on the three IT/EN pairs: 0 differences. `diff` of `dist/` against the pre-task build: only `index.html` and `en/index.html` changed; `llms.txt`, sitemap and every other file are byte-identical. `llms.txt` confirmed unchanged: it does not mention the free quote, the certifications label or the experience wording.
  - For the maintainer: the training preview now has two buttons with the same destination ("Richiedi il programma e il preventivo" and "Vedi programmi e pacchetti" both go to the Formazione page). I applied item 5 literally and did not remove the second button (not in scope); decide whether to drop "Vedi programmi e pacchetti" or point the call back to `#contatti`.
  - The facts sheet still lists "preventivo gratuito" only for consulting and development: the maintainer updates it (task note).
- Tester:
- Reviewer:

- Combined review of 009 and 011-017 (2026-11-30): Tester PASS, SEO APPROVE, GEO APPROVE, Reviewer APPROVE, no P1/P2; the reports are pasted at the end of `tasks/009-og-image.md`; open decisions in `tasks/R-009-final-end-check.md`.
