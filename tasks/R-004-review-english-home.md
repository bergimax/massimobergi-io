# R-004 — Maintainer review: English Home, switcher, hreflang (task 004)
Status: decided-fix-pending
Type: review
Depends on: 004 (done after the fix round and the Reviewer), R-001
Labels: docs
Approved by maintainer: no

Opened by the orchestrator under specs.md D-040. Nothing here blocks the queue. Everything
marked **provisional** is already in `site/` and is kept unless you reject it in the review
session. Nothing is published before that session. To read: `cd site && npm run build &&
npm run preview`, open `/en/`. Exact copy: `site/src/content/en/{home,chrome,programmes}.ts`;
the full list of non-literal sentences is in the Implementer entries of
`tasks/004-english-home-switcher.md`.

## A. English copy to approve (provisional, mirrors the current Italian Home)
Head: title "Massimo Bergi — IT and AI Consultant in Brescia, Italy"; description "Consulting, development and training on AI and IT for companies and schools in Brescia, Italy, in person and remotely. The first call is free."
Wording choices: "IT and AI Consultant"; "master's degree in Computer Engineering (degree class LM-32)" (never "engineer" for you); "AI Engineer" only inside Case 1 (as the facts); "Projects" instead of "Cases"; Case 1 "Internal AI assistant with Open WebUI, Ollama and Qdrant", all components self-hosted, "In production in the cloud, sized to scale up to about 40 employee users"; "ATA staff (administrative, technical and auxiliary school staff)"; "(IFTS software development courses)"; "(prompts)" gloss; programme names Basic IT skills, Cybersecurity basics, AI basics, Advanced AI; step 3 "Delivery"; certification titles in their English originals; British English with a direct "you".

## B. Decisions taken provisionally (P1-P14 of the task; ask one at a time)
P1 no switcher and no `en` alternate on `/formazione/` and `/privacy/` until 007/008 (alt: switcher pointing to `/en/`); P2 English links only to same-page anchors until `/en/training/` exists (alt: link to the Italian page labelled "(in Italian)"); P3 no English Privacy link until 008; P4 switcher labels "Italiano" / "English" (alt "IT"/"EN"); P5 British English; P6 `og:locale` `en_GB` (alt `en_US`); P7 "IT and AI Consultant"; P8 degree wording; P9 keep "AI Engineer" in Case 1 only (alt "AI engineering"); P10 programme names (see above); P11 English section ids; P12 "VAT no." label on English pages ("Partita IVA" stays on Italian); P13 own WebSite `@id` per language, shared Person and ProfessionalService `@id`; P14 "Projects" (the anchor id stays `cases` on purpose; rename it with 007 if you prefer).

Also different on purpose: the English JSON-LD `hasOfferCatalog` is named "Services", the Italian one "Servizi per le aziende" (R-001 D5 is open). Currently out of sync with the Italian Home on purpose, until you answer Q1: IT "fino a circa 40 dipendenti" vs EN "about 40 employee users"; the ATA gloss only in English; the Case 1 title.

## C. Questions for you
1. Italian Home, to keep both languages in sync (R-001): replace "fino a circa 40 dipendenti" with "dipendenti utilizzatori" (clearer: sized for 40 users, not used by 40 today) and add a gloss to "personale ATA" ("amministrativo, tecnico e ausiliario"); also "AI aziendale" -> "assistente AI interno" in the Case 1 title? Any change to the Italian text must be mirrored in `en/home.ts` in the same fix task.
2. Do you want "Italy" in the English footer ("Lumezzane (BS), Italy")? It supersedes the literal wording of D-028.
3. In which language(s) can the courses be delivered (Italian only, or also English)? Needed before task 007: an English `Course` with `inLanguage: en` would claim English delivery. Default until you answer: no `inLanguage` on the courses.
4. The six English target phrases suggested by SEO (translations of D-037; not in the facts): "AI consultant Brescia"; "IT support for companies Brescia"; "custom software development Brescia"; "IT training for schools Brescia"; "cybersecurity training for companies"; "on-premises or cloud AI". Approve or drop.
5. Keep "Projects" for the section name (alt "Cases")?
6. Certifications label: in English "certifications" reads like professional certification (R-001 D2): "My certifications (a selection)" or "Courses and specialisations I completed (a selection)".
7. Optional: "freelance" in the title, description or JSON-LD description (now only in the About lead).

## D. Publish gates for the English pages (block publishing, never the build)
- **EN-G1** (met by the build of task 007: the English Home now links to `/en/training/`) Publish `/en/` together with `/en/training/` (task 007), and `/en/privacy/` (008) before the contact form goes live on `/en/`: the English form needs the English privacy notice and consent text, with the same gates as R-003. If `/en/` goes out alone you accept the thin training section knowingly.
- **EN-G2** Re-sync check after R-001/R-002: structure-parity script and digit multiset on `/` and `/en/`; glosses ATA, IFTS, "(prompts)"; the "40" wording in both languages.
- **EN-G3** You approve the English strings, head texts and JSON-LD descriptions (this review).
- **EN-G4** JSON-LD across pages: identical Person/ProfessionalService `@id` everywhere, WebSite `@id` per language, `sameAs` once per page on the Person only, every value in the visible text.
- **EN-G5** hreflang reciprocal across the whole site (script over all pages; tasks 007 and 008 must each add the page, the `en` alternate, the switcher and the English links in the same change: the only failure mode is publishing one side of a pair); `/formazione/` gets `en` only when `/en/training/` exists (same for privacy); sitemap carries the same pairs.
- **EN-G6** Off-site profiles (your action): GitHub bio ("IT and AI Consultant · Brescia, Italy"), website field and pinned repositories; LinkedIn English headline and site URL. The public GitHub page now shows no bio, location or website, so `sameAs` confirms nothing about your title and city.
- **EN-G7** After publishing, add English prompts to the monthly test in `docs/geo-log.md` ("Who is Massimo Bergi, IT consultant in Brescia?"; "AI training for schools in Brescia"; "Is Massimo Bergi a licensed engineer?" expecting no "engineer"; "How many employees use the AI assistant from his case?" expecting "sized for about 40", not "40 use it").

Note after task 007: the English Home Hero button and nav now go to `/en/training/`, a "See programmes and packages" button was added, "Teachers and students in their final school years" and a new delivery line were changed on the English Home (see R-007); its Training section no longer has a gap.

Note after task 008: the English Privacy page and the English footer Privacy link now exist (R-008); EN-G5 (hreflang reciprocal across the whole site) is met by the build, and `/en/privacy/` must be published before any English form (EN-G17).

## E. Open items
Note after task 005: the sitemap (six URLs with alternates), `robots.txt`, `llms.txt` and the favicon variants are built; the review is in `tasks/R-005-review-sitemap-llms.md` (`og:image` is the follow-up 009).
`/en/training/` (007) and `/en/privacy/` (008); sitemap with `xhtml:link` alternates, robots, `llms.txt` English entries, PNG/ICO favicons and a language-neutral `og:image` (task 005, the image is your asset); optional later polish: `lang="it"` on the university name, a `WebPage` node per page and `url` = `/` for the shared entities; screen-reader pass of the switcher (`aria-current="true"` on a non-link span; fallback: a visually hidden "(current language)"); Caddy: `/en` -> `/en/` and `www` -> apex to check at deploy.

## Maintainer decisions (review session, 2026-11-30, chat answers one at a time)
A: English Home copy approved, with the R-001 decisions mirrored. P4-P14 confirmed (switcher "Italiano"/"English", British English, `en_GB`, "IT and AI Consultant", degree wording, "AI Engineer" only in Case 1, programme names, "VAT no.", WebSite `@id` per language). P1-P3 are superseded (all six pages exist).
1. **Italian Home synced to English:** "fino a circa 40 dipendenti" -> "dipendenti utilizzatori"; add the ATA gloss "personale ATA (amministrativo, tecnico e ausiliario)"; Case 1 title "assistente AI interno" instead of "AI aziendale".
2. **English footer: "Lumezzane (BS), Italy"** (supersedes the literal D-028 wording for English only; Italian stays "Lumezzane (BS)").
3. **Course language: Italian, English on request.** Both Formazione pages say it in one sentence (the Implementer proposes the wording; it needs the maintainer's end check), the Course structured data declares `inLanguage` accordingly (Italian; the English-on-request line stays visible text only unless the Reviewer finds a correct way to express it), and `llms.txt` states it once per block. The facts sheet does not hold this fact: the maintainer updates it.
4. The six English target phrases are approved as search targets for the English copy (not as claims).
5. English section name "Projects" kept. 6. English certifications label "Main certifications". 7. "freelance" stays only in the About lead.
Status: decided; fix task 014.
