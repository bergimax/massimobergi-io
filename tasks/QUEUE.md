# Task queue

Ordered list kept by the orchestrator (specs.md D-040). Review tasks wait for the review
session at the end of the queue; nothing is published before it.

| # | Task | Type | Status | Notes |
|---|---|---|---|---|
| 001 | Astro skeleton and Italian Home | build | ready-for-review | Tester PASS x2, SEO, GEO, Reviewer APPROVE; copy waits in R-001 |
| 002 | Formazione page (it) with FAQ; Home links to it | build | ready-for-review | Tester PASS x2, SEO, GEO, Reviewer APPROVE; copy and decisions in R-002 |
| 003 | Privacy page (it) and legal footer | build | ready-for-review | Tester PASS, SEO, GEO, Reviewer APPROVE; copy, decisions and publish gates in R-003 |
| 004 | English Home + language switcher + reciprocal hreflang (shared infrastructure) | build | ready-for-review | Tester PASS, SEO, GEO, Reviewer APPROVE; copy, decisions and English publish gates in R-004 |
| 007 | English Formazione (`/en/training/`) | build | ready-for-review | Tester PASS, SEO, GEO, Reviewer APPROVE; copy, decisions and publish gates in R-007 |
| 008 | English Privacy (`/en/privacy/`) | build | ready-for-review | Tester PASS, SEO, GEO, Reviewer APPROVE; copy, decisions and publish gates in R-008 |
| 005 | sitemap, robots, llms.txt, favicon/OG image | seo | ready-for-review | Tester PASS, SEO, GEO, Reviewer APPROVE; copy, decisions and deploy checks in R-005 |
| 009 | `og:image` text card 1200x630 (white on #0b7a70, language-neutral, per-language alt), `twitter:card` summary_large_image, stricter `check:seo` group (`tasks/009-og-image.md`) | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 010 | Move the reciprocity and parity check scripts into `site/scripts/` so the pipeline can run them | ops | ready-for-review | Implementer done, Reviewer APPROVE; `npm run check:all` documented in `docs/testing.md`; AGENTS.md row left for the maintainer |
| 011 | Apply the R-001 decisions to the Home (it, then mirrored in en) | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 012 | Apply the R-002 decisions: delete certificate FAQ, remove the negation from llms.txt and the script, NIS2 wording, drop "una sessione" (it and en) | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 013 | Apply the R-003 decisions: Privacy it and en edits, Home contact link | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 014 | Apply the R-004 decisions: Home sync, English footer, course language | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 015 | Apply the R-007 decisions: Italian/English Formazione sync, English title, FAQ with name | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 016 | Apply the R-008 decisions: Privacy location and glosses in both languages | build | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 017 | Apply the R-005 decisions: llms.txt territory, place, cases wording | seo | ready-for-review | Implementer done; Tester PASS, SEO, GEO, Reviewer APPROVE (combined report at the end of `tasks/009-og-image.md`); decisions for the end check in R-009 |
| 006 | Node 22.23.5 and Astro 7.4.13 upgrade | ops | ready-for-review | Implementer done, Reviewer APPROVE; only inlined CSS serialisation differs; rollback in `tasks/006-baseline/`; browser support note for the maintainer |
| 019 | Apply the R-009 decisions: remove duplicate button, course-language FAQ, GDPR wording, small alignments | build | ready-for-review | Implementer done, Reviewer APPROVE (also Tester/SEO/GEO view); no re-read needed |
| 018 | check-seo hardening: Italian assistant-directed rule, `\beuros?\b`, `property=`/`name=` per tag, English WebSite `@id`, remove dead `keepInMarkup` in `FormazioneJsonLd.astro` | ops | ready-for-review | Implementer done, Reviewer APPROVE (also Tester/SEO/GEO view); no re-read needed |
| 020a | Local git, `.gitignore`, private-data scan, first commit; first push of `main` to private `bergimax/massimobergi-io` | ops | done (pushed 2026-11-30) | commit 9398e5a; G1, G3-G5 recorded in `tasks/020-github-repo-pipeline.md` |
| 020b | Workflows `.github/`, `ops/deploy`, `site/.nvmrc`; `engines` and Dependabot | ops | done (PR #1 merged 2026-11-30) | Tester PASS, SEO, Reviewer APPROVE; maintainer read and merged the PR |
| 020c | VPS deploy user, directories, Caddy `<base>/current`, DNS preview, keys, smoke deploy, rollback test, production dry run | ops | done (2026-11-30) | preview deploy and rollback proven; dry run green; no real publish |
| 020d | Close-out: preview.caddy aligned, AD-009, docs and task 020 closed (`task/020d-closeout`) | ops | ready-for-review | PR to `main`, the maintainer merges |
| 022 | Multi-page structure: light Home + Servizi, Chi sono, Contatti (D-046, D-047; `tasks/022-multipage-structure.md`) | build | done (published 2026-12-01) | PR #4 merged; Tester PASS, SEO, GEO, Reviewer (only blocker was the missing Tester report, now recorded); provisional copy in R-010; the Umami task was renumbered 025 |
| R-010 | Review: multipage provisional copy and decisions (`tasks/R-010-review-multipage.md`) | review | answered | maintainer answered 7/7 in chat; Q7 applied in PR #4; Q6 opens a new task (two search pages), not started |
| 026 | Two search pages (`tasks/026-search-pages.md`; IT+EN, D-048) | build | done (published 2026-12-01) | PR #7; Tester PASS x2, SEO, GEO, Reviewer APPROVE; 16 pages live; Q5 (thin/duplicate content) to watch in Search Console |
| 030 | Server services: form service, Umami, Uptime Kuma, install runbook (`tasks/030-server-services.md`; absorbs 021, 025, 023) | ops | done (published 2026-12-02) | PR #10 (code), PR #12 (go-live, flags on, Privacy values); installed on the VPS 2026-12-02; Privacy gates G1, G2, G4 met; G5 closed 2026-12-06 (backups confirmed by the maintainer); Privacy approved by the maintainer 2026-12-06; PR #11 superseded by #16 |
| 021 | Form service (FastAPI, SQLite, systemd, Caddy `/api/contact`; D-017, D-027, D-029, AD-003) | ops | merged into 030, done | live 2026-12-02 |
| 025 | Umami (Docker, `stats.` subdomain; D-019, AD-004) | ops | merged into 030, done | live 2026-12-02 |
| 023 | Uptime Kuma (Docker, SSH tunnel; AD-008) | ops | merged into 030, done | three monitors; notification recipient and hours still to set by the maintainer (Q6) |
| 024 | Search Console and Bing verification, DNS `TXT` (D-026) | ops | done (maintainer, 2026-12-06) | Google TXT live in DNS 2026-12-01; maintainer verifies and submits the sitemap; Bing method to confirm |
| 031 | Language switcher: small flags (Italy, United Kingdom) | build | done (published 2026-12-02) | PR #14 |
| 032 | Side menu on the left and a family of SVG illustrations (D-049, D-050) | build | done (published 2026-12-02) | PR #15 |
| 033 | Install script: define the `contact_api` snippet before the site block that imports it | ops | done (published 2026-12-02) | PR #16 |
| 034 | Form: same email rule as the server; pages revalidate (no stale Contatti) | build | done (published 2026-12-02) | PR #17 |
| 035 | Illustrations on the inner pages (D-050) | build | done (published 2026-12-02) | PR #18 |
| 036 | Servizi: compact case cards with a link to the full case on the two child pages (R-011 Q5, thin/duplicate content); release-ops agent aligned with the pipeline; Kuma notification settings (Q6) | build + ops | ready-for-review | branch `task/036-queue-cases-release-ops`; `npm run check:all` green, private-data scan clean; the build is not yet published |
| R-009 | Final end check: remaining copy and design decisions after 009-017, then the single publish approval (`tasks/R-009-final-end-check.md`) | review | decided (fix 019) | |
| R-001 | Review: Home copy and provisional choices (`tasks/R-001-review-home-it.md`) | review | decided (fix 011) | |
| R-002 | Review: Formazione copy and provisional choices (`tasks/R-002-review-formazione-it.md`) | review | decided (fix 012) | |
| R-003 | Review: Privacy copy, provisional choices and publish gates G1-G6 (`tasks/R-003-review-privacy-it.md`) | review | decided (fix 013) | |
| R-004 | Review: English Home copy, switcher, hreflang, provisional choices and English publish gates (`tasks/R-004-review-english-home.md`) | review | decided (fix 014) | |
| R-007 | Review: English Formazione copy, provisional choices and publish gates (`tasks/R-007-review-english-formazione.md`) | review | decided (fix 015) | |
| R-008 | Review: English Privacy copy, provisional choices and publish gates (`tasks/R-008-review-english-privacy.md`) | review | decided (fix 016) | |
| R-005 | Review: sitemap, robots, llms.txt copy, favicons, deploy checks (`tasks/R-005-review-sitemap-llms.md`) | review | decided (fix 017) | |
| R-011 | Review: search pages copy, slugs, links (`tasks/R-011-review-search-pages.md`) | review | answered | Q1-Q4, Q6, Q7 answered in chat and applied; Q5 (duplicate text) fixed in task 036 |
| 037 | Close Privacy: professional check waived, G6 met (`updated.date` 2026-12-06 in both languages, sitemap `lastmod` follows) | build | ready-for-review | branch `task/037-close-privacy` |
| 039 | Visibility check 2026-12-06 (seo-tester + geo-tester): report filed (`tasks/039-visibility-2026-12-06.md`), GEO table in `docs/geo-log.md` | visibility | done | |
| 040 | Maintainer: verify Google Search Console and Bing Webmaster (DNS TXT), submit sitemap, request indexing of /, /servizi/, /formazione/, the two child pages; re-run tests in 2-4 weeks (same as step 2 below) | seo/geo | blocked (DNS, maintainer) | P1 of 039 |
| 041 | Maintainer: GitHub bio, e.g. "Consulente IT e AI · Brescia · massimobergi.io" + site URL; align LinkedIn headline and About | geo | waiting-maintainer | no site change |
| 042 | Home: standalone first sentence, IT and EN | geo | ready-for-review | applied in PR (task 046 branch) on the maintainer's "apply" of 2026-12-06; replaces the hero subtitle |
| 043 | /servizi/ and /en/services/: short visible FAQ + FAQPage | geo | ready-for-review | four questions from the facts (services, first call, territory, free quote); PR `task/043-servizi-faq`; the text waits for the maintainer's reading |
| 044 | /formazione/ title "Formazione informatica per scuole e aziende — Brescia" | seo | ready-for-review | applied in the same PR |
| 045 | /formazione/ security phrase in the FAQ answer; /en/training/ title shortened to 44 characters | seo | ready-for-review | applied in the same PR |
| 046 | Markup/ops from 039 | seo/geo | done (nothing to change) | canonical on `/contatti/?tipo=...` is already `/contatti/` (checked live); www is a single hop over HTTPS; Course `inLanguage` stays `it` (D-042); `lastmod` stays on the Privacy pair only (honest by design, check-seo); `no-cache` on pages stays (Contatti stale-cache incident), longer cache for static assets is an optional ops change on the VPS, not done |
| R-013 | Review: visibility proposals with visible copy (`tasks/R-013-review-visibility-2026-12-06.md`) | review | answered in part | Q1, Q3, Q4, Q5 applied (recommended options) on the maintainer's instruction; Q2 (FAQ) open |
| 047 | IT consulting service rewritten: "Consulenza IT e revamping", Linux and Windows, revamping, not ticketing (D-051); Servizi, Home card, form label, llms.txt, Privacy list, checks | build | ready-for-review | PR on branch `task/047-consulenza-it-revamping`; the facts sheet still has the old service wording: the maintainer updates it |
| 048 | Header: Menu button on the left, name, language switcher on the right (D-052) | build | ready-for-review | `Header.astro` and `global.css`; checked on desktop width in the browser; narrow phone width not checked |
| 050 | Home hero: one paragraph written by the maintainer replaces the subtitle and the value sentence (IT; EN is a faithful translation, to be read) | build | ready-for-review | branch `task/050-home-intro` |
| 052 | Visibility check 2026-12-06, second run (seo-tester + geo-tester): report `tasks/052-visibility-2026-12-06-second-run.md`, GEO table in `docs/geo-log.md` | visibility | done | no P1/P2 defect; site not yet indexed |
| 053 | Servizi title with "consulenza IT" | seo | ready-for-review | applied on the maintainer's "apply all" of 2026-12-06 (R-014 Q1) |
| 054 | Home H1 with the city | seo | ready-for-review | applied on the maintainer's instruction although the recommendation was no (R-014 Q2) |
| 055 | Home territory sentence | geo | ready-for-review | applied on the maintainer's instruction although the recommendation was no (R-014 Q3) |
| 056 | Example of revamping | geo | waiting-maintainer | not applied: needs a true fact from the maintainer (R-014 Q4) |
| 057 | Explicit "not helpdesk" sentence | geo | not done | conflicts with D-051 (never write "ticket" for this service); needs a new decision to change (R-014 Q5) |
| 058 | Distinct og images | seo | deferred | not applied: new image design (D-045) and per-page alt texts, low priority (R-014 Q6) |
| R-014 | Review: second visibility run (`tasks/R-014-review-visibility-second-run.md`) | review | answered in part | Q1, Q2, Q3 applied (maintainer, chat 2026-12-06); Q4 needs a fact; Q5 blocked by D-051; Q6 deferred |
| 059 | Re-run seo-tester and geo-tester with Search Console and Bing data | visibility | planned for 2026-12-20 | same 8 + 9 queries |
| 060 | Local visibility Brescia: schema audit, territory wording on Contatti and parity (`tasks/060-local-visibility-brescia.md`; competitor findings) | seo + geo | ready-for-review | provisional copy; reviews, aggregateRating, case study, address blocked (see C table) |
| R-015 | Review: local visibility, Google Business Profile and reviews (`tasks/R-015-review-local-visibility.md`) | review | waiting-maintainer | maintainer has no Google reviews yet (2026-12-06); Q1-Q3 decide the profile work |
| 061 | EU funding disclosure: page, footer block and poster duties for the FSE+ incentive (`tasks/061-eu-funding-disclosure.md`) | compliance | waiting-maintainer | needs facts row, official logo block, project title and aims; new page needs a Decided row in specs.md |
| 062 | Link the Google Business Profile from footer, Contatti and `sameAs` (`tasks/062-google-profile-link.md`) | seo + geo | ready-for-review | share link used as given (maintainer, 2026-12-06); R-015 Q1-Q2 answered |
| R-016 | Review: copy of the two personal ML project cards on Servizi (`tasks/R-016-review-ml-project-cases.md`) | review | answered | Q1-Q3 approved in chat 2026-12-18, markers removed; Q4 (GitHub repo description/topics) is the maintainer's own action |
| R-FINAL | Review session: all R-NNN one question at a time, then the single publish approval | review | in-progress | all seven reviews answered 2026-11-30; fix tasks done; the pipeline is ready: the **single publish approval** (production environment) is the only approval still to be given |

**Published 2026-12-02:** PR #10 and #12 merged; the contact form (`/api/contact`) and the Umami statistics are live; Privacy updated with the verified values (update date 2026-12-02).

**Published 2026-12-01:** PR #4, #6, #7 and #8 merged, 16 pages live (the footer-count check in `deploy.yml` now follows the built page count). Next steps below are renumbered from there.

**Done 2026-12-06:** Kuma notification set and tested (Gmail SMTP, settings in `ops/uptime-kuma/README.md`); the two admin password files in `/root` shredded after the maintainer copied them; the install SSH key removed from the VPS (access closed); Search Console and Bing submitted by the maintainer; GitHub bio set; facts sheet updated.

**Next steps (updated 2026-12-06):**
1. Search Console and Bing (024/040): wait for the first data, then re-run the seo-tester and geo-tester in 2-4 weeks (`docs/geo-log.md`).
2. FAQ on Servizi (R-013 Q2, task 043): the geo-expert writes the text from the facts, the maintainer reads it.
3. Optional ops: the form mail label still says "assistenza IT" (needs a form-api update on the VPS); longer cache for static assets in Caddy.
4. Watch Search Console for the two child pages of Servizi (duplicate content, R-011 Q5).
5. Gallo S.p.A.: the name stays out until written permission (D-023).

Blocked (need the maintainer; not deferrable): none. The publish approval is the `production` environment click on each run. Server access for agents is closed; a new key is needed for any future server task.
