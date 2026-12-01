# 026 — Two search pages: "AI aziendale on-premise o cloud" and "sviluppo software su misura Brescia"
Status: planned
Type: build
Depends on: 022 (multipage structure) merged to `main` (PR #4). No other task.
Labels: feature, seo, geo
Branch: `task/026-search-pages`

## Goal
A visitor (or an AI assistant) who searches "AI aziendale on-premise o cloud" or "sviluppo software su misura Brescia" lands on a page that answers that question in plain words and leads to "Parliamone", in Italian and in English. Source: `tasks/R-010-review-multipage.md` Q6, maintainer chose "create now".

## Scope
Rules that govern this task: D-005, D-006, D-007, D-021, D-024, D-025, D-030, D-032, D-033, D-034, D-035, D-037, D-040, D-041, D-044, D-046, D-047, D-002, D-003. `specs.md` is not edited by this task.

New pages, four files, each page has an Italian and an English version (trailing slash, lowercase, no extension, hreflang `it`, `en`, `x-default` = Italian, reciprocal):

| Page | it | en |
|---|---|---|
| A. AI aziendale on-premise o cloud | `/servizi/ai-aziendale-on-premise-o-cloud/` | `/en/services/on-premise-or-cloud-ai/` |
| B. Sviluppo software su misura | `/servizi/sviluppo-software-su-misura/` | `/en/services/custom-software-development/` |

Slug rationale (provisional, see "Needs maintainer approval" 1): D-047 fixes only the four top-level pages, so these are new URLs. They sit one level under Servizi so the hierarchy is visible and the existing URLs stay unchanged (no redirects). Slugs carry the topic words of the target search; "Brescia" is in the title/h1/meta of page B, not in the URL (the territory is city-level text, D-008). English slugs are real English words, not translations of the Italian string.

Placement:
- Menu: **no new item**. D-046 fixes the main menu at four items (Servizi, Formazione, Chi sono, Contatti). On the two new pages the "Servizi" item carries `aria-current="true"` (parent section; the page itself is not a menu item). On Servizi (and the current page) behaviour is unchanged.
- Servizi page: add a link from the AI service block to page A and from the software development block to page B ("Approfondisci" / "Read more" style label, provisional), plus, if the implementer finds it fits, the case-1 card links to page A. Existing Servizi copy is not rewritten; links are added after the existing text of each block. This makes both pages reachable in two clicks from the Home (Home card, Servizi, page), as `docs/seo-geo.md` asks.
- Each new page: a visible back link to Servizi, a visible link to the other new page where it makes sense, and a closing call to action "Parliamone" to `/contatti/` or `/en/contact/` (same `RequestCta` component as Servizi).
- Home: unchanged (stays light, D-046).
- Sitemap: `pagePairs` in `site/src/content/pages.ts` gets two pairs (`ai-on-prem-cloud`, `custom-software`) after `services`; the sitemap endpoint follows it. Total 16 URLs (eight pairs), it then en per pair, order: home, services, services/ai, services/software, training, about, contact, privacy. Priority `0.7` for the four new URLs (provisional, Google ignores it); no `lastmod`.
- `site/public/llms.txt`: two new bullets per language block under the Servizi bullet (name, URL, one factual clause each, no price, no certificate wording); the file stays within the limits already enforced by `check:seo` (≤ 60 lines, ≤ 4000 bytes, sentences ≤ 45 words, only the digits "24" outside URLs). Today it is 35 lines and 3727 bytes: the two bullets of 2 x 2 lines must fit in the remaining ~270 bytes, so the implementer shortens, not drops, an existing Servizi clause only if needed and reports it (moved text, not new claims).
- JSON-LD (per `docs/seo-geo.md`): each new page carries `WebPage` with `about` the topic, `inLanguage`, `isPartOf` = the `WebSite` `@id`; the minimal `Person` with the shared `@id` `https://massimobergi.io/#person`, same `name` and `jobTitle` as every other page; one `Service` whose `provider` = that `@id`, `name` and `description` equal to visible text, `areaServed` only if a territory sentence is visible on that page (otherwise omit, as decided in R-010 Q5). No `offers`, no price, no `image`, no email/phone/address, no FAQ node unless a visible FAQ exists (this task adds none). Page A `Service`: AI implementation. Page B `Service`: custom software development.
- Files (implementer may adjust names, not behaviour): `site/src/content/{it,en}/servizi-ai-onprem-cloud.ts` and `servizi-software.ts`; types in `site/src/content/types.ts`; pages `site/src/pages/servizi/ai-aziendale-on-premise-o-cloud/index.astro`, `site/src/pages/servizi/sviluppo-software-su-misura/index.astro`, `site/src/pages/en/services/on-premise-or-cloud-ai/index.astro`, `site/src/pages/en/services/custom-software-development/index.astro`; reuse `PageIntro`, `RequestCta`, layout head/hreflang; one small JSON-LD component per new page (or one shared with props). Scripts: `site/scripts/check-seo.mjs`, `check-hreflang.mjs`, `check-parity.mjs` (pair lists written out, 8 pairs / 16 pages), `ops/deploy/post-deploy-checks.sh` (12 becomes 16). Docs: `docs/architecture.md` (Site structure), `docs/testing.md` (`check:all` paragraph: sixteen pages, eight pairs), `docs/seo-geo.md` (JSON-LD table rows). Never `specs.md`, `build/facts.md`, `tasks/QUEUE.md`.

## Facts used
From `build/facts.md` (Confermato, Pubblico = sì). Nothing else may appear on the pages.

Common:
- Identity: name Massimo Bergi, "Consulente IT e AI", target aziende (and scuole only where a fact names them), territory Brescia e provincia in presenza, Lombardia occasionally, all Italy remotely; work modes in presenza e da remoto.
- Pricing: no public price, only "preventivo gratuito" (D-044); "Parliamone"; reply time "entro 24 ore lavorative"; "call iniziale gratuita" and the four steps of How I work (D-032), as already approved on Servizi.
- Public email only through the Contatti page (already live there), D-024.

Page A (AI aziendale on-premise o cloud):
- Service "Implementazione AI": include assistenti interni, automazioni, integrazioni con i sistemi aziendali; consegna: assistente o automazione funzionante, documentata, con formazione all'uso (D-033).
- Case 1 as approved in D-030/D-034: collaborazione di due mesi (ottobre-novembre 2026) come AI Engineer per un'azienda; assistente AI interno per circa 40 dipendenti, tutti i componenti ospitati in proprio (nessun servizio AI esterno); analisi costi-benefici tra on-premise e cloud, poi sviluppo con Open WebUI, modelli linguistici eseguiti in locale con Ollama e database vettoriale Qdrant, installato su cloud con tutti i componenti auto-ospitati e pensato per scalare; messo in produzione su cloud, dimensionato per scalare fino a circa 40 dipendenti. Never "40 people use it today", no provider name, no figures from the analysis, nothing about the company.
- Training row AI avanzata: "modelli locali per dati riservati", "costi e rischi" as a content item of the course (one link to Formazione is allowed, reusing the approved Formazione wording).
- Skills: Claude Agent SDK, Docker e Kubernetes (AWS e Google Cloud), Linux, reti e sistemi IT (only as named items, only if visible on Chi sono already).
- Search target (D-037): "AI aziendale on-premise o cloud".

Page B (sviluppo software su misura Brescia):
- Service "Sviluppo software su misura": the four project types of D-021 with their technologies exactly as listed (automazioni e integrazioni: Python, n8n o Make, API; applicazioni e agenti AI: Claude, Claude Agent SDK; web app e API: Python, JavaScript, database SQL; analisi dati e dashboard: Python, SQL); consegna: software consegnato con codice, documentazione e supporto iniziale (D-033); "preventivo gratuito" (D-044).
- Case 2 as approved (D-030): gestionale per la rotazione degli orari del personale, costruito dalla disponibilità delle persone e dalle necessità dell'azienda, "in fase di test", no result, no use, no savings, no customers.
- Case 1 may be referenced by one sentence and a link to page A or Servizi (software built around an AI assistant), only with the approved wording.
- Background (only the lines the sheet allows): oltre 10 anni di esperienza tecnica (dal 2014), laureato magistrale in Ingegneria informatica (LM-32), sviluppo di sistemi automatici di trading con NinjaTrader (2012-2018), AI Engineer collaboration; tecnologie non elencate non si nominano.
- Territory: "Brescia e provincia" in presenza, remote all Italy (D-037 asks for Brescia in the title/H1).
- Search target (D-037): "sviluppo software su misura Brescia".

## Missing facts
Omit, do not invent:
- Any general claim on the merits of on-premise versus cloud (cost, security, performance, compliance, "which one is better", "when to choose"), any figure, any hardware, any cloud provider, any regulatory statement beyond the sheet. The sheet only says that case 1 compared the two and chose cloud with self-hosted components. See "Needs maintainer approval" 2.
- A third case, client names, testimonials, results of case 2, number of projects, percentages, hourly rates.
- Prices, delivery times, SLA, guarantees, support periods beyond "supporto iniziale" (D-033).
- Technologies not in the sheet (no React, no cloud brand names beyond AWS/Google Cloud skills, no other models); no certificate wording (D-041).
- Photo, public phone, booking link, form markup (task 021: Contatti shows the email).
- A territory sentence for Lombardia/Italia on these pages, unless the maintainer approves it (R-010 Q4 kept only "Brescia e provincia").

## New text: provisional (D-040)
Everything below is drafted by the Implementer from the facts above and from existing approved sentences, flagged `provisional` in a code comment next to the string, listed in the final report so the orchestrator can open `tasks/R-011-review-search-pages.md`:
- For each of the four pages: `<title>` (≤ 60 chars), meta description (≤ 155), h1, lead sentence, h2 headings, short paragraphs, link labels, llms.txt bullets.
- The "Approfondisci"/"Read more" link labels on Servizi.
- Sitemap priority 0.7.
Not provisional: every moved/reused approved string (service include/delivery sentences, case 1 and 2 texts, "Parliamone", "Preventivo gratuito", How I work).

### Proposed copy outline (provisional, pending maintainer approval; headings and key points, not final prose; the English page mirrors it)

**Page A, IT** (`/servizi/ai-aziendale-on-premise-o-cloud/`)
- Title idea: "AI aziendale: on-premise o cloud? — Massimo Bergi" (target search, ≤ 60). Meta idea: one sentence, assistente AI interno, on-premise o cloud, esperienza reale, preventivo gratuito.
- h1: "AI aziendale: on-premise o cloud?"
- Lead (answer-first): who I am and what I do on this topic in one self-contained sentence: "Sono Massimo Bergi, consulente IT e AI a Brescia: aiuto le aziende a portare un assistente AI interno in casa propria, con tutti i componenti ospitati in proprio, e a scegliere dove installarlo."
- h2 "Cosa significano on-premise e cloud": two plain-word definitions (on-premise = sui server dell'azienda; cloud = su server di un fornitore a cui ci si collega via internet). Definitions only, no pros/cons ranking (D-035: technical terms in plain words).
- h2 "Cosa faccio": the AI implementation service text as approved (assistenti interni, automazioni, integrazioni; consegna documentata con formazione all'uso), plus "modelli eseguiti in locale".
- h2 "Un caso reale" (anonymous, "un'azienda"): case 1 approved text: assistente per circa 40 dipendenti, analisi costi-benefici on-premise vs cloud, Open WebUI + Ollama + Qdrant, installato su cloud con componenti auto-ospitati, dimensionato per scalare fino a circa 40 dipendenti. No figures, no provider.
- h2 "Come lavoro": the four steps (link or reuse the approved block; first call free).
- Related: link to the Formazione programme "AI avanzata" (modelli locali per dati riservati) and to page B.
- CTA "Parliamone" + "Preventivo gratuito".

**Page B, IT** (`/servizi/sviluppo-software-su-misura/`)
- Title idea: "Sviluppo software su misura a Brescia — Massimo Bergi". Meta idea: automazioni, applicazioni e agenti AI, web app e API, dashboard per aziende di Brescia, codice e documentazione, preventivo gratuito.
- h1: "Sviluppo software su misura a Brescia"
- Lead (answer-first): "Sviluppo software su misura per aziende di Brescia e provincia: dal gestionale alle automazioni, ti consegno il software con codice, documentazione e supporto iniziale."
- h2 "Cosa posso costruire": the four project types with their technologies exactly as listed.
- h2 "Cosa ricevi": delivery sentence (codice, documentazione, supporto iniziale); free quote.
- h2 "Un esempio": case 2 (rotation management, "in fase di test", no result) and one sentence pointing to case 1 / page A.
- h2 "Da dove vengo": one or two sentences from the experience lines (oltre dieci anni di esperienza tecnica, laurea magistrale in Ingegneria informatica), link to Chi sono.
- h2 "Come lavoro": four steps as approved.
- CTA "Parliamone".

Open point inside the outline: whether "Come lavoro" is repeated or only linked (recommend: a one-line link to Servizi, to avoid duplicate content).

## Acceptance criteria
Run in `site/`: `npm ci` once, `npm run build`, `npm run check:all`, plus every command of `docs/testing.md`.

Structure and URLs
1. `site/dist/` holds exactly 16 `index.html` pages: the twelve of task 022 plus the four URLs of the Scope table. Check: `find dist -name index.html | sort | wc -l` = 16 and `check:hreflang`. No existing URL changes and no redirect file is added.
2. Each new page has one `<h1>`, the h1 text differs from every h2, `<html lang>` is right, one canonical (origin + path), no `noindex`. Check: grep count of `<h1` = 1; `html-validate` (CI) passes.
3. Header: the four menu items, in the same order, on the four new pages; none is a new item; `aria-current="true"` (not `page`) on "Servizi"/"Services"; the language switcher on each new page links to its own equivalent in the other language (not to the other Servizi). `check:seo` "header menu" group updated and passing.
4. Servizi (both languages) links to page A and page B from the right service block; every link resolves; no Servizi text changed except the added link labels. Check: `git diff` of `servizi.ts` shows additions only; `linkinator` finds no broken link or anchor; each new page is reachable in two clicks from the Home (script or manual path recorded in the report).
5. Each new page links back to Servizi and ends with the "Parliamone" call to action pointing to `/contatti/` or `/en/contact/`; no link to a removed Home anchor.

Facts and copy
6. Every factual sentence is traceable to a row in "Facts used"; the report carries a table (sentence, fact row). The Reviewer confirms against `build/facts.md`. No general advice or comparison on on-premise versus cloud beyond two neutral definitions (see approval 2); no figure, no provider name, no company detail; "circa 40 dipendenti" appears only as "dimensionato per scalare fino a circa 40 dipendenti" (grep `utilizz` and `40` on the new pages: no sentence says that 40 people use it).
7. Case 2 says "in fase di test" and states no result; no sentence on the new pages says that the form is live.
8. Content greps of `docs/testing.md` on `dist/` give no output (forbidden title "Ingegnere"/"Ing."; prices and euro words; placeholders; certificate/attestato words, allowed only the existing "Main certifications" label on Chi sono; engineer words, allowed only "Computer Engineering" and "AI Engineer"). No `ciao@` address (D-024).
9. The Italian copy uses the informal "tu" (no "Lei", "La contatti"); technical terms are explained in plain words (D-035); the English page is the same content, not a different set of claims (`check:parity` passes with the eight pairs).
10. Technologies named on page B are only those of D-021 / the sheet; a grep of the built page for a short list of unlisted names (written in the report) finds none.

SEO and GEO
11. `<title>` ≤ 60, meta description ≤ 155, both unique across all 16 pages, in both languages; the title or h1 of A carries "on-premise" and "cloud", the title and h1 of B carry "sviluppo software su misura" and "Brescia" (it) and the English equivalent. New `check:seo` group fails if any rule is broken (extend the existing "titles and descriptions" group to 16 pages).
12. Hreflang: `EXPECTED_PAIRS` in `check-hreflang.mjs` and `check-parity.mjs` extended to eight pairs, written out in the script (not read from the site); each page has exactly it/en/x-default, x-default = Italian, reciprocal. Both scripts fail when one of the sixteen pages or one alternate is removed (the Tester proves it on a scratch copy of `dist/`).
13. `sitemap.xml`: 16 URLs, order and priorities as in Scope, each with the three `xhtml:link` alternates, no `lastmod` on the new URLs; `xmllint --noout dist/sitemap.xml` passes; `check:seo` sitemap groups (count, priorities, one `<loc>` per built page) updated and passing. `robots.txt` is byte-identical to the current file (D-025).
14. `llms.txt`: two new bullets in each language block, exactly one clause each; limits of `check:seo` still pass (≤ 60 lines, ≤ 4000 bytes, sentences ≤ 45 words, only "24" as digits outside URLs, no price/certificate/assistant-directed wording); the script's expected bullet counts, URL order and page-token map are updated and pass.
15. JSON-LD: each new page parses (`python3 -m json.tool` loop of `docs/testing.md`, extended to 16 pages); every value is visible on the same page; shared Person `@id`, same `name` and `jobTitle` as other pages; no `offers`, price, `image`, email, phone or address; every `url` with a path resolves to a built page. New `check:seo` group asserts these.
16. og/twitter tags are present once on each new page (same card, per-language alt, `summary_large_image`, D-045); check:seo og group passes on 16 pages.
17. `ops/deploy/post-deploy-checks.sh`: URL count 12 becomes 16 (or derives from `pagePairs`); `bash -n` passes; `ops/caddy/production.caddy` needs no change (state it in the report).
18. No new JavaScript: the only `<script>` elements in `dist/**/*.html` are `type="application/ld+json"`. Contrast and tap targets reuse existing components; the Tester measures link contrast in both themes (≥ 4.5:1, D-015) and checks 320 px and 1280 px without horizontal scroll.

Process and hygiene
19. Both languages exist for each page; hreflang present; forbidden title absent; no prices; no private data (`bash ops/check-private-data.sh --tracked` passes, no tax identifier, phone, PEC, street address).
20. `npm run check:all` passes (astro check 0 errors, check:seo, check:hreflang, check:parity, check:keyfacts); the checks of `docs/testing.md` pass; a local `npm run preview` of the four pages is looked at in both languages and both themes.
21. Docs updated in the same branch: `docs/architecture.md` (Site structure: 16 pages, the two child URLs), `docs/testing.md` (sixteen pages, eight pairs), `docs/seo-geo.md` (JSON-LD rows for the two Service pages).
22. SEO expert then GEO expert review done after the checks (process step 5), no open P1: one target search per page (A: "AI aziendale on-premise o cloud"; B: "sviluppo software su misura Brescia"), no keyword stuffing, no hidden text, no text aimed at AI crawlers, answer-first lead on both pages; the report says that the pages do not duplicate Servizi text beyond the moved blocks.

## Needs maintainer approval
Per D-040 nothing stops the pipeline: the work proceeds on the recommended options (provisional) and the orchestrator opens `tasks/R-011-review-search-pages.md`. Publishing needs the production approval and is not part of this task.

1. **URL scheme (decision to record).** D-047 covers only the four top-level pages; these four URLs need a new Decided row (the orchestrator records it from the maintainer's answer). Recommendation: nested under Servizi as in Scope. Alternative: top-level `/ai-aziendale/` and `/sviluppo-software/` (shorter, but no hierarchy). Proceed as provisional with the recommendation; a changed slug later means a rename plus a redirect task, so ask before publishing.
2. **On-premise vs cloud content.** The sheet contains no general statement about on-premise versus cloud, only case 1 (cost-benefit analysis, chosen cloud with self-hosted components). Recommendation: page A uses only the case, the service text, two neutral definitions and the method (analisi costi-benefici, then scelta); no pros/cons table. If the maintainer wants a real guide ("quando conviene l'una o l'altra"), he must give the criteria and have them added to the facts sheet first (task blocked on the sheet, not on the pipeline).
3. **Copy**: titles, h1, leads, headings, link labels and llms lines above. Recommend approving in R-011; a rejection opens a fix task.
4. **Servizi change**: adding the two links to existing Servizi blocks (copy of the blocks unchanged). Recommend yes.
5. **Menu**: no new item, "Servizi" shown as current on child pages (recommended). Alternative: a submenu, rejected here because D-046 fixes four items and no heavy JavaScript.
6. **Territory sentence** on page B ("Brescia e provincia in presenza, da remoto in tutta Italia"): the sentence exists approved on Contatti; repeating it is public copy. Recommend yes, so that `areaServed` can be marked up; if no, omit `areaServed` (R-010 Q5).
7. **Whether Home card 1/3 should link straight to the new pages** instead of Servizi: recommend no (Home unchanged, D-046); the maintainer may change it in R-011.
8. Sitemap priority 0.7 for the new URLs (provisional).

## Out of scope
- Any new fact, claim, case, testimonial, price, comparison table or general advice on on-premise versus cloud (needs the facts sheet, see approval 2).
- Further search pages ("consulente AI Brescia" already Home, "corsi sicurezza informatica aziende", "assistenza IT aziende Brescia"), a blog, per-programme pages, a Casi page.
- Contact form and pre-fill (task 021); photo; analytics; Caddy, DNS, firewall, SSH, secrets, `.github/`, Umami, Uptime Kuma, Search Console.
- Editing `specs.md`, `AGENTS.md`, `build/facts.md`, `tasks/QUEUE.md`.
- Publishing to production.
