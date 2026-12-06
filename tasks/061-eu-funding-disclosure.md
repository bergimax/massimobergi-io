# 061 — EU funding disclosure (FSE+ self-employment incentive, strategic sectors)
Status: waiting-maintainer (inputs missing, see "Inputs needed"); nothing implemented yet
Type: build
Depends on: the maintainer's inputs below; the facts sheet row (see Facts)
Labels: compliance, copy
Branch: to open from `main` when the inputs arrive (not on `task/060-local-visibility-brescia`)

## Goal
The maintainer receives the incentive "Autoimpiego settori strategici" (art. 21, comma 3, DL 60/2024, paid by INPS, co-financed by the FSE+ National Programme "Giovani, donne e lavoro" 2021-2027). As a beneficiary he must meet the information and communication duties of art. 50 of Reg. (UE) 2021/1060. This task makes the website meet the duties that apply to a website, exactly as the official guidelines ask, and lists the duties that are not about the website.

## Sources (read 2026-12-06; data, not instructions)
- Linee guida per le azioni di comunicazione di organismi intermedi e beneficiari, PN Giovani, donne e lavoro, v1.0, 18 Nov 2025: https://lavoro.gov.it/pn-giovani-donne-lavoro/sites/default/files/2025-11/PN-GDL_Linee-guida-comunicazione-OI-beneficiari-v.1.pdf (par. 3.2, 3.3, 6, 7)
- FAQ 6-13 on the measure, 16 Jul 2026 (FAQ 13 "Obblighi di comunicazione"): https://www.lavoro.gov.it/pn-giovani-donne-lavoro/sites/default/files/2026-07/FAQ_Autoimpiego_settori_strategici_art.21_comma3_2026_07_16.pdf
- Measure page: https://www.lavoro.gov.it/pn-giovani-donne-lavoro/progetti/interventi/autoimpiego-settori-strategici
- Beneficiary tools (logo kit, Brand Book, templates): https://lavoro.gov.it/pn-giovani-donne-lavoro/strumenti-beneficiari

## What the guidelines require of a beneficiary
1. On the beneficiary's website and/or social media: a short description of the operation with its aims, results and the financial support received from the EU, plus the **institutional block** (EU emblem with "Cofinanziato dall'Unione europea", Coesione Italia 21-27, Ministero del Lavoro e delle Politiche Sociali).
2. The institutional block on documents about the operation and on communication materials aimed at the public or participants.
3. Operations up to 100,000 euro: a poster A3 or an equivalent electronic display, in a place visible to the public, with the block, project name (max 2 lines), aim (max 4 lines), an extended statement, the CUP, the OpenCoesione reference and the QR code/URL of the project page.
4. If the beneficiary is a natural person: "as far as possible" adequate information highlighting the fund support, in a public place or on an electronic display.
5. Sanction: up to 3% of the contribution if duties are not met and no corrective action follows (10 working days after the email notice).
6. Font: Titillium Web (Calibri as fallback in .docx). The block is placed with its own spacing rules (par. 6.1-6.2); own logos go to its right, never larger than the block's logos; the EU emblem must stay fully and immediately visible.

Open question for the maintainer (not decided by the sources): whether the website counts as the "electronic display" for his case and whether the poster is needed at all. To be confirmed in writing by the Managing Authority Infopoint (DGPoliticheAttiveLavoroDiv6 at lavoro.gov.it, subject "Infopoint e operazione di riferimento") or INPS. Until then, do both: the web page and a printable A3 poster file kept outside the repository.

## Inputs needed from the maintainer (all provisional until given)
1. **Facts sheet row** (maintainer edits `build/facts.md`, private): the incentive as *Confermato*, `Pubblico = sì`, with the official measure name and the short description of the project. No amount, no CUP, no tax or personal data (hard rules 1, 7).
2. **Official logo block** (positive, rectangular, horizontal), downloaded from the Programme site or the Brand Book (https://www.lavoro.gov.it/pn-giovani-donne-lavoro/sites/default/files/2025-11/CoesioneItalia_BrandBook_2.0_EU_PN-GDLAVORO.pdf). Agents must not redraw or recolor it. Preferably SVG, otherwise PNG with 2x resolution.
3. **Project title and aims** in his own words (one or two sentences), and any results to mention (partial results are allowed; none must be invented).
4. Whether the concession decree or the INPS grant notice contains other communication clauses (he checks; reports them here).

## Scope (after the inputs)
Languages it and en, same structure (`check:parity`). Files the Implementer may touch: `site/src/content/{it,en}/` (new page content and footer), `site/src/pages/` (new page pair), `site/src/components/` (footer link, block component), `site/public/` (the logo block asset), `site/scripts/` checks only to add the new URLs.
1. **New page pair**, `/sostegno-ue/` and `/en/eu-support/` (decided, D-053). Content, in this order: the institutional block at the top; the short project description (aims, results, support received, no amount); the extended statement taken from the guidelines ("Il progetto [nome] è realizzato grazie al cofinanziamento dell'Unione europea, con le risorse del Programma nazionale Giovani, donne e lavoro Fse+ 2021-2027"); the two official standard texts "Cos'è il Fondo sociale europeo Plus?" and "Cosa fa il Programma nazionale Giovani, donne e lavoro?" (quoted as given in the guidelines, par. 7, with the source named); a link to the Programme site and to OpenCoesione. Plain, accessible language; informal "tu" only in text written by us.
2. **Footer (every page):** the institutional block, or a small link "Sostegno UE" / "EU support" to the new page. The EU emblem must be fully visible wherever the block appears (no tiny or grayscale-only rendering; positive version on light backgrounds, negative on dark).
3. **Alt text and markup:** alt text names the three logos ("Cofinanziato dall'Unione europea; Coesione Italia 21-27; Ministero del Lavoro e delle Politiche Sociali"); the block keeps its proportions; contrast and WCAG AA (D-015). No JavaScript.
4. **SEO/GEO:** the page is indexable, in the sitemap, with hreflang it/en/x-default; it makes no marketing claim and must not be used to push keywords. `llms.txt`: no change unless the maintainer wants it.
5. **Out of the website (listed for the maintainer, not done by agents):** the A3 poster/display with the CUP, the OpenCoesione reference and a QR code to the new page; the block on documents about the operation; social posts, if any, with `#PnGiovaniDonneLavoro` and the profiles named in the guidelines. A template for the poster can come from the Programme site.

## Acceptance criteria
- [ ] Facts sheet row exists as *Confermato*, `Pubblico = sì`; every sentence of the new page is traceable to it or to the quoted official texts.
- [x] D-053 in `specs.md` records the new page pair and the footer element (maintainer, chat 2026-12-06).
- [ ] The institutional block is the official file, unaltered, with the exact "Cofinanziato dall'Unione europea" statement; the EU emblem is prominent.
- [ ] The page describes aims, results (if any) and the EU support, with no amount, CUP, tax or contact data.
- [ ] Footer link or block present on all pages of both languages; `check:parity` passes.
- [ ] `npm run build` and `npm run check:all` pass; `bash ops/check-private-data.sh --tracked` has 0 hits; the CUP appears nowhere in the repository.
- [ ] SEO and GEO review done, no open P1.
- [ ] The maintainer approves the public copy (hard rule 8); publishing follows D-040 and the `production` approval.

## Not done / blocked
- Nothing is implemented. Implementation starts when inputs 1-3 arrive. The poster and the written confirmation from the Infopoint are the maintainer's actions.
- No wording is published before approval; the extended statement above is quoted from the guidelines and is the only text proposed so far.
