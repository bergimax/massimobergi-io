# 022 — Multi-page structure: light Home + Servizi, Chi sono, Contatti
Status: ready-for-review
Type: build
Depends on: none (the form service of task 021 is not needed: the Contatti page shows the public email until it is live, D-017)
Labels: feature, seo, geo
Branch: `task/022-multipage`

Numbering note for the orchestrator: `tasks/QUEUE.md` already uses "022" for the Umami ops task (planned, not started). This file takes 022 because the branch and the request name it; renumber the Umami row (and its mentions in `docs/architecture.md`, "Follow-up 022") when you add this task to the queue.

## Goal
A visitor lands on a light Home (who Massimo is, three service cards, two buttons) and reaches Servizi, Formazione, Chi sono and Contatti from a compact top menu, in Italian and in English. Existing approved copy is moved to the new pages, not rewritten.

## Scope
Decisions that rule this task: D-046 (structure), D-047 (URLs), the "Per-page specs" table of `specs.md`, D-005, D-007, D-014, D-017, D-025, D-030/D-031/D-034 (cases), D-032, D-033, D-036, D-037, D-040, D-041, D-044, D-045. `specs.md` is not edited by this task.

Pages (all with an Italian and an English version; trailing slash; hreflang `it`, `en`, `x-default` = Italian, reciprocal):

| Page | it | en | Sections (in this order) |
|---|---|---|---|
| Home | `/` | `/en/` | Hero (h1, value sentence, buttons "Parliamone" and "Scopri la formazione"); three service cards (AI; Formazione; Assistenza IT e sviluppo software); short note about Massimo (approved short bio D-009, link to Chi sono) |
| Servizi | `/servizi/` | `/en/services/` | Page intro (h1); the three services (AI, IT support, software development; existing `Services` content incl. D-021, D-033, D-044 "Preventivo gratuito"); Come lavoro (D-032); Casi (the two anonymous cards, D-030/D-034); call to action "Parliamone" to Contatti |
| Chi sono | `/chi-sono/` | `/en/about/` | The existing About content (lead, bio, facts, skills, certifications, languages, LinkedIn link); no portrait (D-022, photo missing) |
| Contatti | `/contatti/` | `/en/contact/` | The existing Contact content (public email, reply time, free first call, area, profiles, Privacy link). No form markup (D-017: the form is published only when the endpoint is live) |
| Formazione | `/formazione/` | `/en/training/` | Unchanged sections (D-014); only link targets change (see AC-12) |
| Privacy | `/privacy/` | `/en/privacy/` | Unchanged |

Files (implementer may adjust names, not behaviour):
- Content, per language (`site/src/content/it/` and `en/`): `home.ts` reduced to meta, hero, `serviceCards`, `aboutNote`, `structured`; new `servizi.ts`, `chi-sono.ts`, `contatti.ts` (same file names in both languages, as `formazione.ts` already does). The objects `services`, `howIWork`, `cases`, `about`, `contact` are moved verbatim (same strings, same section `id`s: `servizi`/`services`, `come-lavoro`/`how-i-work`, `casi`/`cases`, `chi-sono`/`about`, `contatti`/`contact`). `chrome.ts`: `nav` becomes four items, all with `page`.
- `site/src/content/types.ts`: split `HomeContent` into a light `HomeContent` and one type per new page; `NavItem` always has `page` (the anchor mode of the Header is removed).
- Components: reuse `Hero`, `Services`, `HowIWork`, `Cases`, `About`, `Contact`, `PageIntro`, `RequestCta` (for the Servizi call to action) unchanged in markup where possible. New: a small `ServiceCards.astro` (Home) and an `AboutNote.astro` (Home). `Header.astro`: four page links, `aria-current="page"` on the current one, brand link to the Home, no JavaScript, no hamburger (four short items wrap or shrink on a 320 px screen). `JsonLd.astro` is split (see AC-9).
- Pages: `site/src/pages/{servizi,chi-sono,contatti}/index.astro` and `site/src/pages/en/{services,about,contact}/index.astro`; the two Home pages are reduced.
- `site/src/content/pages.ts`: six pairs (`home`, `services`, `training`, `about`, `contact`, `privacy`); `sitemap.xml.ts` follows it.
- `site/public/llms.txt`; `site/public/robots.txt` (unchanged text).
- Scripts: `site/scripts/check-seo.mjs`, `check-hreflang.mjs`, `check-parity.mjs`, `check-keyfacts.mjs` (only if it needs a path), `ops/deploy/post-deploy-checks.sh`.
- Docs: `docs/architecture.md` (Site structure), `docs/testing.md` (`check:all` paragraph: twelve pages, six pairs, new groups), `docs/seo-geo.md` (JSON-LD table rows for Servizi, Chi sono, Contatti). Never `specs.md`.

Commits may be reviewed in this order (all inside this branch): 1 content split and pages; 2 menu and Home; 3 sitemap, hreflang, scripts; 4 JSON-LD; 5 llms.txt and docs. If the Reviewer prefers, the orchestrator splits the branch into two tasks at the 2/3 boundary.

## Facts used
From `build/facts.md` (Confermato, Pubblico = sì):
- Identity and positioning: name, profession "Consulente IT e AI", target (aziende e scuole), main title, value sentence, area and work modes, service priority AI, formazione, assistenza IT, sviluppo (Home hero, Home cards, Chi sono).
- Contacts and legal: public email, LinkedIn, GitHub, reply time "entro 24 ore lavorative", "Parliamone" opens the form (until live: email), city only Lumezzane (BS) (Contatti, footer, llms.txt).
- Services: the three service rows with include/delivery/"preventivo gratuito" (Servizi; Home cards reuse their first sentences).
- How I work: four steps (Servizi).
- Training: the four programmes, formats, packages, delivery (unchanged on Formazione; Home card reuses `training.intro`).
- Bio and credentials: short bio, degree, experience, teaching, skills (max 8), certifications, languages (Chi sono; the short bio on Home).
- Cases 1 and 2 as already approved in D-030/D-034 (Servizi).
- Search targets (D-037), mapped to pages below.

Search target per page (D-037; guides title, meta, headings only; the SEO expert revises with Search Console data):

| Page | Target search | Note |
|---|---|---|
| Home | consulente AI Brescia | existing title already carries it |
| Servizi | assistenza IT aziende Brescia | secondary, only through service names and case 1 title already approved: "sviluppo software su misura Brescia", "AI aziendale on-premise o cloud"; they get no page of their own (later step) |
| Formazione | formazione informatica scuole Brescia | secondary "corsi sicurezza informatica aziende" as already on the page |
| Chi sono | none from D-037; the name "Massimo Bergi" (navigational) | no keyword added |
| Contatti | none | no keyword added |

## Missing facts
Omit, do not invent:
- Photo of Massimo (D-022): no portrait on Chi sono or Home.
- Public phone / WhatsApp, booking link (D-010), Partita IVA value in the repository (entered at build time only, as today).
- Named clients, testimonials, a third case: no new case, no Testimonianze.
- Form fields markup and endpoint (task 021): Contatti shows the email only.
- Any prices (D-007).
- A target search from D-037 for Chi sono, Contatti, and a dedicated page for "sviluppo software su misura Brescia" and "AI aziendale on-premise o cloud".

## New text: provisional (D-040, reviewed in task R-010)
Everything below is written by the Implementer from existing sentences, flagged `provisional` in a code comment next to the string, and listed in the final report so the orchestrator can open `tasks/R-010-review-multipage.md`:
- H1 and one-sentence lead of Servizi and Contatti (Chi sono reuses the existing About lead as lead; its h1 is the existing section title "Chi sono"/"About").
- Header navigation `aria-label` ("Menu principale" / "Main menu"; the old "Sezioni della pagina" is no longer true).
- Home card 3 title "Assistenza IT e sviluppo software" / "IT support and software development" (it merges two existing service names; descriptions are the existing `include`/`delivery` sentences) and the card link labels.
- Home note link label to Chi sono; call-to-action label and lead on Servizi (the button label is the existing "Parliamone"; the lead sentence is new).
- `<title>` and meta description of the new Servizi, Chi sono and Contatti pages (and of the Home if it changes), in both languages, ≤ 60 and ≤ 155 characters, unique.
- llms.txt lines of the three new pages.
Not provisional (existing approved copy, moved): every string of the sections listed under Files.

## Acceptance criteria
Run in `site/`: `npm ci` once, `npm run build`, `npm run check:all`; plus the commands in `docs/testing.md`. Each item names how it is checked.

Structure and URLs
1. `site/dist/` holds exactly these twelve `index.html` pages: `/`, `/servizi/`, `/formazione/`, `/chi-sono/`, `/contatti/`, `/privacy/` and `/en/`, `/en/services/`, `/en/training/`, `/en/about/`, `/en/contact/`, `/en/privacy/`. Check: `find dist -name index.html | sort` and `check:hreflang`. No other new URL, no redirect file added, no existing URL changed.
2. Each page has one `<h1>`, an h1 text different from every h2 on the page, `<html lang>` right. Check: grep count of `<h1` per page equals 1; `html-validate` (CI) passes.
3. The Home contains hero, three cards, the short note and nothing else in `<main>`: no `id="servizi"`, `id="come-lavoro"`, `id="casi"`, `id="chi-sono"`, `id="contatti"` sections, no cases, no contact block. Check: `grep -c` of those ids on `dist/index.html` and `dist/en/index.html` is 0. The Home shows exactly the two buttons "Parliamone" (target `/contatti/` and `/en/contact/`) and "Scopri la formazione" (`/formazione/`, `/en/training/`).
4. Servizi shows, in this order: intro, the three services, Come lavoro, Casi (two cards, case 2 says "In fase di test" with no result), call to action. Section ids `servizi`, `come-lavoro`, `casi` (en: `services`, `how-i-work`, `cases`) exist on the page. Chi sono and Contatti carry the existing About and Contact sections. Check: open the six built pages; `grep` the ids.

Copy moved, not rewritten
5. The text of the moved sections is identical before and after. Check (scratch dir under the session scratchpad, not in the repo): build `main` and the branch; for each section id of AC-4 and for the About and Contact sections, the visible text extracted from the old Home and from its new page is byte-identical in both languages (strip tags, collapse whitespace). Any difference must be listed in the report and be only a changed heading level or an added page intro. `git diff -M --color-moved=zebra main -- site/src/content` shows the moved blocks as moved.
6. No new factual claim: every new string in AC "provisional" list is built from an existing sentence or a navigation label; the Reviewer confirms against `build/facts.md`. Checks that must give no output on `site/dist/`: the five greps of `docs/testing.md` (forbidden title; prices; placeholders; certificates, only the "Certificazioni principali"/"Main certifications" label allowed; engineer, only "Computer Engineering" and "AI Engineer"). No sentence says that the form is live. No `ciao@` address (D-024).

Menu and accessibility (D-046, D-015)
7. The header menu has four links in this order: Servizi · Formazione · Chi sono · Contatti (en: Services · Training · About · Contact), on every page of both languages, pointing to the page URLs of AC-1; the current page has `aria-current="page"`; the brand links to the Home of the language; the language switcher links to the equivalent page of the other language (not the other Home). Check: new check group in `check-seo.mjs` ("header menu") that fails if a page lacks one of these, plus `check:hreflang` switcher check.
8. No new JavaScript: in `dist/**/*.html` the only `<script>` elements are `type="application/ld+json"`. Check: `grep -rho '<script[^>]*>' dist --include=*.html | sort | uniq -c`. At 320 px width and at 1280 px the header does not scroll horizontally and every menu item is a tap target of at least 44 x 44 CSS px (or the maintainer-visible equivalent spacing); the menu is usable with the keyboard alone, focus is visible, the skip link still works. Link text and button contrast measured at 4.5:1 in both themes (D-015): the Tester records the measured values in the report. Lighthouse accessibility, when available, reports no failed audit on the six Italian pages.

Structured data (docs/seo-geo.md)
9. JSON-LD per page, all parsing with `python3 -m json.tool`, all values visible on the same page, no `offers`, no price, no `image`:
   - Home: `Person` (name, jobTitle, description = the approved short bio, url, sameAs LinkedIn/GitHub), `ProfessionalService` with `hasOfferCatalog` (three or four `Service` items, `url` to `/servizi/...` or `/formazione/`), one `WebSite` with `@id` `<home>#website` (existing group of `check:seo` still passes). `knowsAbout`, `alumniOf`, `knowsLanguage` leave the Home (they are no longer visible there) and go to Chi sono.
   - Servizi: minimal `Person` (same `@id` `https://massimobergi.io/#person`) + three `Service` nodes (provider = Person `@id`, `areaServed`, name and description from the visible service text). No FAQ node (no FAQ exists: do not add one).
   - Formazione: unchanged (Course x4 with `inLanguage` it, FAQPage).
   - Chi sono: `AboutPage` + `Person` with description, alumniOf, knowsAbout (the visible skills), knowsLanguage, sameAs.
   - Contatti: `ContactPage` + minimal `Person`; no email, phone or address in the markup.
   - Same `name` and `jobTitle` on every page that carries the Person. Any `url` in the JSON-LD that has a path resolves to a built page and any fragment exists as an id on it. Check: new group in `check-seo.mjs`.
10. Hreflang: `check:hreflang` passes with `EXPECTED_PAIRS` extended to the six pairs (reference list written out in the script, not read from the site), exactly it/en/x-default per page, x-default = Italian URL, canonical = origin + path. `check:parity` passes with the six pairs (the Privacy extras keyed by pair, not by index). Both scripts fail if one of the twelve pages or one alternate is removed (the Tester proves it by deleting one page from a scratch copy of `dist/`).

Sitemap, robots, llms.txt, og
11. `site/dist/sitemap.xml` lists the twelve URLs, ordered it then en per pair, home, services, training, about, contact, privacy, each with the three `xhtml:link` alternates; priorities `1.0 0.9 0.8 0.6 0.6 0.3` (provisional); `lastmod` only on Privacy. `xmllint --noout dist/sitemap.xml` passes; `check:seo` groups updated (12 pages, priority list, one `<loc>` per built page) and pass. `robots.txt` is byte-identical to the current file (D-025) and `check:seo` still passes unchanged. The og tags (one of each, same card, per-language alt, `summary_large_image`) are present once on all twelve pages (existing `check:seo` group, D-045). No query-string URL is listed.
12. `llms.txt`: bullets for Home, Servizi, Formazione, Chi sono, Contatti, then Privacy, in each language (12 internal links, plus LinkedIn and GitHub); one email line; one clause per page that moved: cases and free first call moved from the Home line to the Servizi line, reply time ("entro 24 ore lavorative" / "within 24 working hours") on the Contatti line, spoken languages and credentials on the Chi sono line, course-language clause still only on the Training line. Still true and checked by `check:seo`: ≤ 60 lines, ≤ 4000 bytes, sentences ≤ 45 words, only the two digits "24" outside URLs, no certificate/price/assistant-directed wording. The script's expected headings, bullet counts, URL order and page-token map (which tokens must appear on which built page) are updated and pass.
13. Titles and descriptions: a new group in `check-seo.mjs` fails when any of the twelve pages has a `<title>` over 60 characters, a meta description over 155, or a title/description shared with another page.

Links and contact targets
14. No internal link points to a removed Home anchor (`/#contatti`, `/en/#contact`, `#servizi` ...). The Formazione section call to action "Richiedi il programma e il preventivo" (it) and "Request the programme and a quote" (en) points to `/contatti/` and `/en/contact/` (the old `/#contatti` and `/en/#contact` are gone). `linkinator` (CI) finds no broken link or anchor. Check: `grep -rnE 'href="[^"]*#(contatti|contact|servizi|services|chi-sono|about|come-lavoro|how-i-work|casi|cases)"' dist` lists only anchors that exist on their own target page.
15. The per-programme "Richiedi questo programma" buttons keep their `mailto:` link with the programme in the subject while the form is not live (provisional, see decision 3). Contatti is the only page with the email as a primary call to action; the footer email stays. The task records, in its report, the contract for task 021: the future pre-filled link has the form `/contatti/?richiesta=formazione&programma=<programme-id>` (it) and `/en/contact/?...` (en), which the form pre-selects (D-036); this task does not implement it and the sitemap never lists it.

Deploy checks
16. `ops/deploy/post-deploy-checks.sh`: the literal `6` for the number of sitemap URLs becomes 12 (or derives from the pairs); `bash -n` passes; run against a local `dist/` or the preview it reports every one of the twelve pages 200, byte-identical and with one-hop redirects for the no-slash and `index.html` forms (the existing loop covers them). The Caddy file `ops/caddy/production.caddy` needs no change (state it in the report).

Process and hygiene
17. Both languages are present for every page above; the Italian copy uses the informal "tu"; no price, no "Ingegnere"/"Ing.", no private data (`bash ops/check-private-data.sh --tracked` passes; no tax identifier, phone, PEC, street address; the Partita IVA stays a build-time variable).
18. `npm run check:all` passes (astro check 0 errors, check:seo, check:hreflang, check:parity, check:keyfacts); the checks in `docs/testing.md` pass (links, HTML validity, sitemap, content greps, JSON-LD parse loop over the twelve pages); a local `npm run preview` of all twelve pages is looked at in both languages and both themes.
19. Docs updated in the same branch: `docs/architecture.md` "Site structure" describes the six pages and URLs (and no longer says "Three pages"; the "Follow-up 022" numbering is left to the orchestrator); `docs/testing.md` states twelve pages / six pairs and the new check groups; `docs/seo-geo.md` JSON-LD table has rows for Servizi, Chi sono, Contatti.
20. SEO and GEO review (process step 5) done after the checks, no open P1: one target search per page as in the table above, descriptive internal link anchors, every service and programme reachable in at most two clicks from the Home, no hidden text, no text aimed at AI crawlers.

## Needs maintainer approval
Nothing blocks this task; per D-040 the work goes on with the recommended options, marked `provisional`, and the orchestrator opens `R-010` for the maintainer's later review. Publishing is not part of this task and still needs the maintainer's production approval.

Decisions (recommendation in each):
1. New copy (intros, labels, titles, meta, llms lines): provisional, drafted from existing sentences as listed above. Recommend approving in R-010. A rejection opens a fix task.
2. Home card 3 combines "assistenza IT" and "sviluppo software" as D-046 says. Recommend the title "Assistenza IT e sviluppo software" with the existing `include` sentence of each service (provisional).
3. Per-programme request links on Formazione. D-036 wants a pre-filled request type; the form does not exist yet and a static page cannot read a query string without JavaScript. Options: (a) keep `mailto:` with the subject until the form is live, section CTA to `/contatti/` (recommended, provisional, works now and sends to the same Contatti destination); (b) point every programme button to `/contatti/` without pre-fill, which loses the programme name. When task 021 ships, a follow-up changes the buttons to the contract in AC-15.
4. Sitemap priorities `1.0 / 0.9 / 0.8 / 0.6 / 0.6 / 0.3` (Google ignores them). Recommend keeping, provisional.
5. Casi stay inside Servizi (D-046). No decision needed; when a third case exists a separate page is a later step.
6. Chi sono h1 equals the existing section title "Chi sono"/"About" (no new wording). Recommend, provisional.
7. Which of the D-037 searches gets a page of its own later (service pages for development and "AI aziendale on-premise o cloud"): a future task, the maintainer decides after Search Console data.
8. Queue numbering: renumber the Umami task, since "022" is taken here (orchestrator, no maintainer action).

## Out of scope
- The contact form, its endpoint and any pre-fill logic (task 021, D-017, D-036).
- Per-service or per-programme pages, a Casi page, Testimonianze, portrait (D-022), blog.
- New facts, new claims, new case studies, prices, certificate wording (D-041).
- Changes to Caddy, DNS, firewall, SSH, secrets, `.github/` workflows, Umami, Uptime Kuma, Search Console.
- Editing `specs.md`, `AGENTS.md`, `build/facts.md`, `tasks/QUEUE.md`.
- Publishing to production.

## Implementer report
Branch `task/022-multipage` (nothing committed). All 20 criteria worked; AC-8 (measured contrast, 44 px tap targets in a real browser, keyboard) and the Lighthouse run are left to the Tester.

### What changed
- Content: new `src/content/{it,en}/servizi.ts`, `chi-sono.ts`, `contatti.ts` (blocks `services`, `howIWork`, `cases`, `about`, `contact` cut from the old `home.ts` by line range, same strings and ids); `home.ts` reduced to meta, hero, `serviceCards`, `aboutNote` (text = `chiSono.about.bio`, one source), `structured`; `chrome.ts` nav = four page items; `types.ts` split (`HomeContent`, `ServiziContent`, `ChiSonoContent`, `ContattiContent`; `NavItem.page` required; `RequestSection.emailLead` optional); `pages.ts` six pairs; Formazione request CTA now `/contatti/` and `/en/contact/`.
- Components: new `ServiceCards`, `AboutNote`, `ServiziJsonLd`, `ChiSonoJsonLd`, `ContattiJsonLd`; changed `Header` (page links only, no anchor mode), `About` (prop `asPageTitle` renders the section title as h1), `RequestCta` (email line only when `emailLead` is set), `JsonLd` (Home only). `TrainingPreview` and the `Training`/`Programme` types are deleted (the Home preview is gone by D-046; its intro sentence is the text of Home card 2). CSS: h1 variant of `.section-head`, `.about-note-link`.
- Pages: `servizi`, `chi-sono`, `contatti` (it) and `en/services`, `en/about`, `en/contact`; the two Homes reduced. Sitemap follows `pages.ts` (priorities 1.0 0.9 0.8 0.6 0.6 0.3, lastmod only Privacy). `robots.txt` untouched.
- `public/llms.txt`: Home, Servizi, Formazione, Chi sono, Contatti, Privacy per language; 35 lines, 3727 bytes.
- Scripts: `check-hreflang` (12 pages, 6 pairs written out), `check-parity` (6 pairs, Privacy extras keyed by pair path), `check-keyfacts` unchanged (its path did not change), `check-seo` (12 entries, priority list, sitemap order, llms headings/URLs/per-page clauses/page-token map, certification-label allowance moved to Chi sono, new groups: header menu, titles and descriptions, h1 vs h2, light Home plus anchors plus Formazione CTA, JSON-LD per page). `ops/deploy/post-deploy-checks.sh`: 6 becomes 12, plus a count of built `index.html` files.
- Docs: `architecture.md` (Site structure, six pages table), `testing.md` (check:all paragraph, certification grep note), `seo-geo.md` (JSON-LD rows for Servizi, Chi sono, Contatti, Home row).

### Checks
- `npm run build`: 12 pages. `npm run check:all`: astro check 0 errors (3 pre-existing hints), check:seo 21 groups passed, check:hreflang 6 pairs OK, check:parity 0 differences, check:keyfacts 21/21.
- Content greps of `docs/testing.md` on `dist/`: forbidden title, prices, placeholders: no output; certificat/attestat: only "Main certifications" on `/en/about/`; engineer: only "Computer Engineering" and "AI Engineer"; no `ciao@`. `xmllint --noout dist/sitemap.xml` ok. `bash ops/check-private-data.sh --tracked`: 0 hits. `bash -n ops/deploy/post-deploy-checks.sh` ok (not run against a live origin: it needs an https origin and the Caddy redirects).
- CI tools run locally: `npx html-validate@11.24.0 'dist/**/*.html'` exit 0; `npx linkinator@8.1.0 dist --recurse --check-fragments` no broken link or anchor. JSON-LD of all pages that carry it parses (Privacy has none, as before); only `application/ld+json` scripts in dist; no `href` with a fragment except the skip link `#main`; one `<h1>` per page; `robots.txt` byte-identical.
- Mutation: removing `en/about` from a scratch copy of `dist/` makes `check:hreflang` and `check:parity` fail; removing the x-default of Contatti makes `check:hreflang` fail.
- AC-5 (scratchpad script `ac5.py`, old build of `main` vs new): visible text of servizi/come-lavoro/casi/chi-sono/contatti (it) and services/how-i-work/cases/about/contact (en) is byte-identical to the old Home sections; the markup is identical too once heading level is ignored (only difference: the Chi sono section title is now an h1, required by AC-2). `git diff -M` cannot show "moved" because the new files are untracked.
- Looked at the built Home at 320 px and Servizi at 1280 px in headless Firefox (light theme): no horizontal scroll, the menu wraps. Dark theme and contrast not measured.
- `ops/caddy/production.caddy` needs no change (new URLs are directories with `index.html`, covered by the existing rules).

### Provisional strings (each has a `provisional` code comment)
IT / EN:
- Menu `navLabel`: "Menu principale" / "Main menu".
- Home: section title "Cosa faccio" / "What I do"; card 3 title "Assistenza IT e sviluppo software" / "IT support and software development"; card links "Scopri l'implementazione AI", "Vedi la formazione", "Scopri assistenza e sviluppo" / "Explore AI implementation", "See the training", "Explore IT support and development"; note title "Chi sono" / "About me", note link "Leggi il mio percorso" / "Read about my career". Card texts are existing sentences (AI include; former Training intro; IT include plus software delivery). Home title and description unchanged.
- Servizi: title "Servizi AI, assistenza IT e software — Massimo Bergi" / "AI, IT support and custom software services in Brescia"; description "Implementazione AI, assistenza e consulenza IT e sviluppo software su misura per le aziende di Brescia e provincia. Preventivo gratuito." / "AI implementation, IT support and consulting and custom software development for companies in Brescia and its province. Free quote."; h1 "Servizi" / "Services"; lead "Cosa faccio per le aziende, come lavoro e due progetti raccontati senza nomi." / "What I do for companies, how I work and two projects told without names."; CTA title "Parliamone" / "Let's talk"; CTA lead "Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita." / "Send me a couple of lines about what you need: the first call is free." (button = existing "Parliamone").
- Chi sono: title "Chi sono — Massimo Bergi, Consulente IT e AI" / "About — Massimo Bergi, IT and AI Consultant"; description "Laureato magistrale in Ingegneria informatica, oltre dieci anni di esperienza tecnica. Competenze e percorso di Massimo Bergi, consulente IT e AI." / "Master's graduate in Computer Engineering, more than ten years of technical experience. Skills and career of Massimo Bergi, IT and AI consultant." The h1 is the existing section title.
- Contatti: title "Contatti — Massimo Bergi, Consulente IT e AI" / "Contact — Massimo Bergi, IT and AI Consultant"; description "Scrivi a Massimo Bergi, consulente IT e AI a Brescia: la prima chiamata è gratuita e la risposta arriva entro 24 ore lavorative." / "Write to Massimo Bergi, IT and AI consultant in Brescia: the first call is free and he replies within 24 working hours."; h1 "Parliamone" / "Let's talk"; lead "Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita." / "Send me a couple of lines about what you need: the first call is free."
- Sitemap priorities. llms.txt lines of Home, Servizi, Chi sono, Contatti (IT and EN); the Formazione and Privacy lines are unchanged.

### Deviations and notes for the Reviewer
- Home section ids are `cosa-faccio`/`what-i-do` and `su-di-me`/`about-note`, so the Home carries none of the ids of AC-3.
- On Contatti the h1 is "Parliamone" while the moved Contact section keeps its h2 "Contatti" and its intro "Parliamone: scrivimi due righe su cosa ti serve.": the h1 and the intro overlap in wording; the maintainer may want to change the h1 in R-010.
- Servizi JSON-LD `areaServed` repeats the Home list (Brescia e provincia, Lombardia, Italia); that territory is visible on Contatti, not on Servizi. AC-9 asks for `areaServed`, so the "visible on the same page" rule is only partly met for this key: a point for R-010 or the SEO expert.
- Home JSON-LD catalog has three `Service` items named like the three cards (urls `/servizi/` twice and `/formazione/`). Person `url` is the Home URL on every page (same `@id` everywhere).
- Privacy pages carry no JSON-LD (as before); the new check asserts that.
- AC-15 contract for task 021 (not implemented): the future pre-filled link is `/contatti/?richiesta=formazione&programma=<programme-id>` (it) and `/en/contact/?richiesta=formazione&programma=<programme-id>` (en), which the form pre-selects (D-036); the sitemap never lists it. The per-programme "Richiedi questo programma" buttons keep their `mailto:` with the programme in the subject; the Formazione section CTA goes to `/contatti/`. The email is a primary CTA only on Contatti (plus the footer and the existing email line of the Formazione CTA section).
- AC-20: I only checked that every service and programme is at most two clicks from the Home (card, then Servizi or Formazione), link anchors are descriptive and no text is hidden; the SEO/GEO review step is still to run.
- Not done: Lighthouse, measured contrast in both themes, keyboard and tap-target measurement, dark-theme look.

## SEO review (SEO expert, 2026-11-30)
Scope: all 12 built pages in `site/dist/` (title, meta, h1/h2, canonical, hreflang, og/twitter, sitemap, robots), D-037, D-046, D-047.
Findings:
- [P2] Servizi IT title lacked "Brescia" (D-037 "assistenza IT aziende Brescia", "sviluppo software su misura Brescia"; EN title had it). Fixed: "Servizi AI, IT e software a Brescia — Massimo Bergi" (51 chars). Provisional.
- [P3] Contatti h1 "Parliamone" overlapped the section intro; the "Contatti" h2 blocked a plain "Contatti" h1 (check:seo rule h1 != h2). Fixed: h1 "Contattami" / "Get in touch" (provisional); the title carries "Contatti"/"Contact".
- [P3] Servizi JSON-LD `areaServed` not visible on the Servizi page: left to GEO (Servizi copy only says "Brescia e provincia" in the meta description).
- [P3] D-037 queries "corsi sicurezza informatica aziende" and "AI aziendale on-premise o cloud" have no dedicated page; the first is covered by Formazione, the second only partly by Servizi (AI). Content gap, not an error.
- [P3] EN Servizi title has no brand (all others do); EN training title is exactly 60 characters. Fine.
OK: titles <=60 and descriptions <=155, all unique; one h1 per page; canonical self-referencing; hreflang it/en/x-default reciprocal on 6 pairs (x-default = Italian); sitemap 12 URLs with alternates; robots allow all plus sitemap; og/twitter complete with real 1200x630 image and per-language alt; og:locale correct; no price, no "Ingegnere".
Target-per-page: Home "consulente AI Brescia"; Servizi "assistenza IT aziende Brescia"/"sviluppo software su misura Brescia"; Formazione "formazione informatica scuole Brescia"; Chi sono and Contatti are brand/entity pages.
Changed: `site/src/content/it/servizi.ts` (meta title), `site/src/content/it/contatti.ts` and `en/contatti.ts` (intro.title).
Needs maintainer: approve the provisional strings above; decide on a page or section for "AI aziendale on-premise o cloud".
Verified with: parsed built HTML (title/meta/link/h1-h2/og), `npm run build`, `npm run check:all` (check:seo 21 groups, hreflang 6 pairs, parity 0 differences, keyfacts 21/21, astro check 0 errors). Not verified: live site, Lighthouse, Search Console.

## GEO review (GEO expert, 2026-11-30)
Scope: JSON-LD of all 12 built pages (parsed from `site/dist/`), `site/public/llms.txt`, visible-text check of each JSON-LD value, copy of Home/Servizi/Chi sono/Contatti; `specs.md` (D-005, D-007, D-024, D-025, D-041, D-046/047), `docs/seo-geo.md`, `build/facts.md`.   Date: 2026-11-30
Findings:
- [P2] `site/src/content/{it,en}/servizi.ts`, `ServiziJsonLd.astro` — `areaServed` on the three Servizi `Service` nodes was not visible on Servizi (territory text lives on Contatti/Chi sono; no approved Servizi copy states it) — decision: key removed, no new visible text, no new claim. `provider` = Person `@id` still ties each Service to the entity; the territory stays on the Home `ProfessionalService` and on Contatti.
- [P2] `site/src/content/{it,en}/home.ts` — Home `ProfessionalService.areaServed` listed Brescia e provincia, Lombardia, Italia, but the light Home shows only "Brescia e provincia" (Lombardia/Italia now only on Contatti) — reduced to the one visible area (matches the playbook, "areaServed Brescia"). Full territory remains visible on Contatti and in `llms.txt`.
- [P3] Home `Service` catalog items (AI, Formazione, IT+software) point to `/servizi/` twice and `/formazione/`, names match the visible cards — OK, no change.
- [P3] Person `url` is the Home of each language on every page, same `@id` `https://massimobergi.io/#person` everywhere; WebSite `@id` is `/#website` (it) and `/en/#website` (en), as before — consistent, no change.
OK (checked): Person/ProfessionalService/WebSite on Home; Servizi = minimal Person + 3 Service, no FAQ; Chi sono = AboutPage + Person (description = approved bio, alumniOf, 8 visible skills, knowsLanguage, sameAs); Contatti = ContactPage + minimal Person, no email/phone/address; Formazione unchanged (Course x4 `inLanguage` it, FAQPage). `name` "Massimo Bergi" and `jobTitle` "Consulente IT e AI" / "IT and AI Consultant" identical on every page that carries the Person. No `offers`, price, image, email, telephone in any markup; Privacy has no JSON-LD (as before). `llms.txt`: 35 lines, headings and 12 internal links for the six pages in both languages, one email line, LinkedIn/GitHub; Servizi line carries cases and free first call, Contatti line the 24-working-hours reply, Chi sono line languages and degree, course-language clause only on Training; no price, certificate, "Ingegnere", assistant-directed or hidden wording; no `ciao@`. Answer-first: Home, Servizi, Chi sono and Contatti open with a self-contained sentence that names the role and place (Home h1/lead, bio on Chi sono); no hidden text, no text aimed at AI crawlers, no new factual claim (the provisional strings are built from existing sentences).
Changed: `site/src/content/it/servizi.ts`, `site/src/content/en/servizi.ts` (remove `structured.areaServed`); `site/src/content/it/home.ts`, `site/src/content/en/home.ts` (`areaServed` = first visible entry only); `site/src/content/types.ts` (`ServiziContent.structured` without `areaServed`); `site/src/components/ServiziJsonLd.astro` (no `areaServed` on Service).
Needs maintainer: none blocking. Optional (R-010): if he wants "Lombardia, Italia" as machine-readable area on the Home, add one visible territory sentence on the Home (approved sentence exists on Contatti; moving or repeating it is public copy).
Verified with: `npm run build` (12 pages), `npm run check:all` (exit 0: astro check, check:seo, check:hreflang, check:parity, check:keyfacts), JSON parse and visible-text comparison of every page's JSON-LD with a Python script, reading `llms.txt`. Not verified: live site, Rich Results/Schema validator, the monthly assistant prompt test (nothing is live yet, so `docs/geo-log.md` is not updated).

## Tester report (2026-11-30, recorded by the orchestrator from the Tester's hand-back)
Result: no P1/P2; AC-1..AC-20 PASS (AC-20 partly: SEO/GEO reviews then done above).
- AC-5: moved text of 10 sections (5 per language) byte-identical to a `main` build.
- AC-8: no horizontal scroll at 320/1280 px, light/dark, 12 pages; header tap targets >= 44 px; keyboard order skip link, brand, 4 items, switcher; focus 3px outline; no console errors. Contrast measured: links and secondary buttons 5.21 (light, white) / 4.82 (light, card) / 8.92 (dark); primary button 5.21 light / 9.23 dark; body text 7.8 light / 9.04 dark. Lowest 4.82. Lighthouse 13.6.0: accessibility, performance, best practices, SEO all 100 on the six Italian pages.
- AC-10: mutation tests (delete `en/about`, delete `contatti`, remove x-default) make check:seo, hreflang, parity fail.
- AC-11..13: 12 sitemap URLs, robots.txt identical to main, llms.txt 35 lines / 3727 bytes; titles <= 60, descriptions <= 155, unique.
- Defects: P3 Contatti h1 overlap (fixed by SEO: "Contattami"/"Get in touch", provisional); P3 Servizi areaServed (fixed by GEO); P3 header ~210 px tall at 320 px (polish, no action).
- Not verified: html-validate and linkinator (npx download denied; run in CI), `post-deploy-checks.sh` against an origin (needs https/Caddy; `bash -n` ok).
