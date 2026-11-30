# R-001 — Maintainer review: Italian Home (task 001)
Status: decided-fix-pending
Type: review
Depends on: 001 (done, Reviewer APPROVE)
Labels: docs
Approved by maintainer: no

Opened by the orchestrator under specs.md D-040. Nothing here blocks the queue. Everything
marked **provisional** is already in `site/` and is kept unless the maintainer rejects it in
the review session (then a fix task is opened). Nothing is published before that session.

To read the page: `cd site && npm run build && npm run preview`, then open the printed URL.

## A. Public copy to approve (all of `site/src/content/it/home.ts`)
Section by section: Hero, Servizi per le aziende, Formazione per scuole e aziende (preview),
Come lavoro, Casi (two cards), Chi sono, Contatti, footer; plus `<title>`, meta description,
Open Graph texts and the favicon (teal square, white "MB").

Changed after the first draft (exact text, each accept/reject):
1. Hero subtitle: "Consulenza, sviluppo e formazione per aziende e scuole a Brescia e provincia" (provisional, SEO)
2. h2 titles: "Servizi per le aziende" and "Formazione per scuole e aziende"; nav stays "Servizi" / "Formazione" (provisional, SEO)
3. Chi sono lead line before the unchanged bio: "Sono Massimo Bergi, consulente IT e AI freelance a Brescia." (provisional, GEO/SEO)
4. JSON-LD ProfessionalService description: "Consulente IT e AI a Brescia. Consulenza, sviluppo e formazione per aziende e scuole." (provisional, GEO)
5. Label: "Le mie certificazioni (una selezione)" (provisional, GEO)
6. Esperienza: "Oltre 10 anni di esperienza tecnica. Dal 2014 al 2025 sono stato Senior Technical Specialist: manutenzione e coordinamento di sistemi tecnologici complessi (controllo, reti, comunicazione)." (provisional; see decision D1)
7. Glosses: "File e cloud (spazi online dove salvare i file)"; "phishing (messaggi falsi che cercano di rubare dati e password)"; "backup (copie di sicurezza dei dati)"; "Qdrant (un archivio che permette di cercare nei documenti per significato)"
8. Skills note: "Docker e Kubernetes: strumenti per far funzionare le applicazioni in ambienti separati e gestirli su più computer."
9. Structured data: `sameAs` (LinkedIn, GitHub) on the Person only; `areaServed` Brescia e provincia, Lombardia, Italia; `hasOfferCatalog` kept (no Offer, no price) (provisional)

## B. Decisions taken provisionally (ask one at a time in the review session)
- **D1 Esperienza wording** (Reviewer P2): (a) keep "manutenzione e coordinamento di sistemi..."; (b) "...: coordinamento di squadre e manutenzione di sistemi tecnologici complessi (controllo, reti, comunicazione)"; (c) "...: manutenzione di sistemi tecnologici complessi (controllo, reti, comunicazione)". Recommended: (b) or (c). Current: (a).
- **D2 Certifications shown (6):** Google Prompting Essentials, Google Use AI Responsibly, Google IT Automation with Python, Google Architecting with Google Kubernetes Engine, MIT Machine Learning with Python, DataTalksClub Machine Learning Zoomcamp. Left out: Data Analytics Professional Certificate (the word "analytics" tripped a task grep: the grep can be narrowed to the Umami script instead, then the certificate can be added), DataExpert.io, edX. Alternative: swap or add.
- **D3 Territory sentence** only in Contatti (not in Servizi).
- **D4 "Preventivo gratuito"** shown for assistenza IT and sviluppo only (the facts give it only for consulting and development).
- **D5 `hasOfferCatalog`** in JSON-LD: keep (SEO and GEO recommend) or delete; its name follows the h2 "Servizi per le aziende" but it also lists Formazione (Reviewer P3): rename "Servizi e formazione" or drop.
- **D6 Eyebrow and h1:** "Consulente IT e AI · Brescia" and "Massimo Bergi, Consulente IT e AI" (capital C) vs the lowercase lead line: choose one form.
- **D7 Interim buttons:** Hero buttons and the training call stay on the same page until the Formazione page (task 002) and the form exist.
- **D8 Unexplained terms** (D-035, Reviewer P3): IFTS, API, SQL, Linux, "AI generativa", "modelli locali", "Machine learning": add short glosses or leave for a technical reader.

## C. Open items (not part of task 001)
- Partita IVA value for the legal footer (task 003); the Privacy link arrives with it.
- Photo and permission to use it (D-022); the About component is ready.
- Open Graph image (plain text image, later task), `favicon.ico`, `apple-touch-icon`.
- `en` hreflang and language switcher arrive with the English Home (task 004).
- Node >= 22.23.4 and Astro 7 (task 006, before the first deploy; Astro 6.4.8 is pinned now).
- Your own actions: update the GitHub profile (bio, location, `https://massimobergi.io` link, pinned repositories) and check the LinkedIn headline ("Consulente IT e AI | Formazione") and city against the site.
- Publishing is not approved and not done; the live placeholder and the VPS are untouched.

## Maintainer decisions (review session, 2026-11-30, chat answers one at a time)
Items A1-A9: approved as written, except A5. A1 hero subtitle kept; A2 section titles kept; A3 "Chi sono" lead line kept; A4 structured-data description kept; **A5 changed: the label above the certifications becomes "Certificazioni principali"** (instead of "Le mie certificazioni (una selezione)"); A6 Esperienza = option (b): "...Senior Technical Specialist: coordinamento di squadre e manutenzione di sistemi tecnologici complessi (controllo, reti, comunicazione)."; A7 glosses kept; A8 Docker/Kubernetes note kept; A9 structured data kept (sameAs, areaServed incl. Lombardia, catalog).
D1 = (b), see A6. D2 the six certifications stay. D3 territory sentence only in Contatti (kept). **D4 changed: "Preventivo gratuito" also on Implementazione AI** (the facts sheet lists it only for consulting and development: the maintainer must update the sheet; the site follows his decision). D5 keep `hasOfferCatalog`, rename it "Servizi e formazione". D6 capital "Consulente" only as title/qualifier, lowercase in running text (as now). **D7 changed: hero "Scopri la formazione" and the training call link to `/formazione/`** ("Parliamone" stays on the Home contact until the form exists). **D8 changed: add short parenthetical glosses to all of IFTS, API, SQL, Linux, AI generativa, modelli locali, Machine learning** (Italian text proposed by the Implementer, approved by the maintainer in R-FINAL's end check).
Status: decided; the fix is task 011 (Italian Home) and must be mirrored in English (see task 011).
