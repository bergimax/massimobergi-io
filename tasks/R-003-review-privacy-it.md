# R-003 — Maintainer review: Italian Privacy policy (task 003)
Status: closed (2026-12-06)
Type: review
Depends on: 003 (done, Reviewer APPROVE for the build)
Labels: docs
Approved by maintainer: no

Opened by the orchestrator under specs.md D-040. The page is **AI-drafted legal text, not
legally reviewed**; the public page does not say it is compliant. Recommended: have it
checked by your accountant or a data-protection professional before publishing. It describes
the target system (form, Gmail, Umami, logs, snapshots), so it must not go live before that
system exists (P1). To read it: `cd site && npm run build && npm run preview`, open `/privacy/`.
Exact public copy: `site/src/content/it/privacy.ts`, footer in `chrome.ts`; the Reviewer's
full list is in its entry of `tasks/003-privacy-page-it.md`.

## A. Publish gates (block publishing of this page, never the build)
- **G1** The form and `/api/contact` are live (AD-003) and the consent text matches section 2; the label links to `/privacy/` ("informativa sulla privacy"); the honeypot is a plain empty input.
- **G2** Release/Ops confirms in writing, from the installed Umami: no cookie set by any page or by `stats.`; telemetry off (AD-004); the data categories listed in section 3 match what is stored; whether the IP is stored; the retention of statistics. Section 3 is corrected to match.
- **G3** `PUBLIC_VAT_NUMBER` is set for the production build so the Partita IVA shows in the footer (D-020); publishing without it is your explicit decision.
- **G4** Release/Ops reports the web-server log fields and retention, whether Caddy logs `/api/contact`, and where the per-IP rate-limit counter lives and for how long; "un periodo limitato" is replaced by the real period and section 4 is made consistent (GEO sentence C).
- **G5** You confirm you will delete requests and replies from Gmail at 12 months and whether to add "Le copie che Google conserva della casella seguono le sue regole."; you confirm the Hostinger and Google statements fit your accounts; you check hPanel for the snapshot cycle and test one restore (AD-007).
- **G6** The final text is approved (ideally after the professional check); `updated.date` is set to the approval day and equals the sitemap `lastmod` (task 005).

## B. Decisions taken provisionally (ask one at a time in the review session)
P1 write for the target system and publish only when live (alt: reduced "live now" variant); P2 controller = name, city, public email (more identification later with the accountant, D-028); P3 VAT via `PUBLIC_VAT_NUMBER` at build time; P4 legal basis = consent + pre-contractual measures, statistics = my interest, no article numbers (needs the professional check); P5 neutral Google transfer sentence; P6 Umami wording incl. data categories (draft until G2); P7 "periodo limitato" for logs; P8 deletion from site database and mailbox; P9 snapshots "sovrascritte secondo i tempi del fornitore", no number; P10 "al più tardi entro un mese"; P11 link to the Garante; P12 authorities, no special-category data, no knowingly collected minors' data, optional data; P13 visible update date set at approval; P14 "Privacy" in the footer only (alt "Informativa privacy"); P15 indexable, no JSON-LD (SEO agrees); P16 no cookie page or banner (decided); P17 GDPR named, no article numbers.

Applied after the fix round (provisional): lead "In breve" with the 12-month rule and the engagement exception; meta description "Come tratto i tuoi dati: chi è il titolare, cosa raccoglie il modulo, niente cookie, richieste conservate 12 mesi e i tuoi diritti."; section 3 "I dati delle visite non vengono inviati a servizi di statistica di terzi: restano sul mio server, ospitato da Hostinger."; section 4 names both components side by side; "al più tardi".
Not applied (your call): GEO B (Google's copies sentence, see G5), GEO A3 ("In breve" list), "non cedo" -> "non comunico".

## C. Questions for you
1. Keep "Ho disattivato l'invio di dati di utilizzo agli sviluppatori di Umami" (true once installed, verified at G2)?
2. Does the policy need a legal basis for server logs (section 4)? (professional check)
3. Is "organizzazione" required in the form? The policy does not say.
4. Add a retention sentence for emails sent directly to the public address?
5. "Non prendo decisioni automatiche" next to the honeypot and rate limit: keep? (professional check)
6. Footer link "Privacy" or "Informativa privacy".
7. A "come tratto i tuoi dati" link in the Home contact section (hardcoded Home copy, needs approval).

## D. Open items
The English `/en/privacy/` now exists (task 008, review in `tasks/R-008-review-english-privacy.md`): every decision you take here must be applied to the English file in the same fix (EN-G14, EN-G19); reciprocal hreflang for the three pairs is built; `/privacy/` in sitemap (priority 0.3, no `changefreq`, `lastmod` = approval date), robots and `llms.txt` (task 005); form consent label (form task); add `/privacy/` prompts to the monthly GEO test after publishing; `og:image` missing on all pages; `vite` import in `astro.config.mjs` and a `.env` at the repository root (tasks 006 and the pipeline task); not verified by anyone: Firefox, Safari, a screen reader.

## Maintainer decisions (review session, 2026-11-30, chat answers one at a time)
- **P1 kept:** publish this page only when the system it describes exists (gates G1-G6 stay; no reduced "live now" variant).
- P2, P3, P11 kept (controller name, city and public email; VAT via `PUBLIC_VAT_NUMBER`; Garante link). P4, P5, P17 kept as draft for the professional check (no article numbers). P6, P7, P9, P10 kept as draft; real values replace them when Release/Ops verifies (G2, G4, G5). P8, P12, P13, P15, P16 kept (indexable, no JSON-LD, no cookie page or banner).
- **Q1 kept:** "Ho disattivato l'invio di dati di utilizzo agli sviluppatori di Umami" (verify at G2).
- **Q2 and Q5 go to the professional check, unchanged.** **Applied:** "non cedo" -> "non comunico" and the sentence "Le copie che Google conserva della casella seguono le sue regole." (GEO B).
- **Q3: the "organizzazione" field of the form is OPTIONAL** (like the phone); the policy says so; the form task must follow (the facts sheet lists the fields without marking it).
- **Q4: add a sentence** saying that emails written directly to the public address are also kept 12 months (confirm the wording with the 12-month rule of section 4/5).
- **Q6: footer link stays "Privacy" (EN "Privacy").** **Q7: add a link "Come tratto i tuoi dati" (EN "How I handle your data") in the Home contact section** pointing to the Privacy page.
Status: decided; fix task 013 (Italian and English together, EN-G14, EN-G19). Publish gates G1-G6 unchanged.


## Gates after the install (2026-12-02)
G1, G2 and G4 met (see the install report in `tasks/030-server-services.md`). G5 still open: Hostinger snapshot cycle and one test restore; Gmail copies at 12 months. **Closed 2026-12-06** (maintainer, chat): G5 closed (backups confirmed), the Privacy copy approved, the professional check (Q2, Q5) **waived**, G6 met: `updated.date` set to 2026-12-06 in both languages (task 037). The text stays AI-drafted and the page makes no compliance claim.
