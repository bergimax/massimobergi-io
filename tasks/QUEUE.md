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
| 026 | Two search pages: "AI aziendale on-premise o cloud" and "sviluppo software su misura Brescia" (`tasks/026-search-pages.md`; IT+EN, D-046/D-047 structure) | build | in-progress | Planner done; implementer works on the Planner's provisional recommendations (nested slugs, no pros/cons guide, Home unchanged); copy, slugs and Servizi links wait in R-011; not published without approval |
| 021 | Form service (FastAPI, SQLite, systemd, Caddy `/api/contact`; D-017, D-027, D-029, AD-003) | ops | planned, not started | needs the maintainer (VPS, secrets, Gmail app password) |
| 025 | Umami (Docker, `stats.` subdomain; D-019, AD-004) | ops | planned, not started | needs the maintainer (DNS, secrets) |
| 023 | Uptime Kuma (Docker, SSH tunnel; AD-008) | ops | planned, not started | needs the maintainer (VPS, secrets) |
| 024 | Search Console and Bing verification, DNS `TXT` (D-026) | ops | planned, not started | needs the maintainer (DNS) |
| R-009 | Final end check: remaining copy and design decisions after 009-017, then the single publish approval (`tasks/R-009-final-end-check.md`) | review | decided (fix 019) | |
| R-001 | Review: Home copy and provisional choices (`tasks/R-001-review-home-it.md`) | review | decided (fix 011) | |
| R-002 | Review: Formazione copy and provisional choices (`tasks/R-002-review-formazione-it.md`) | review | decided (fix 012) | |
| R-003 | Review: Privacy copy, provisional choices and publish gates G1-G6 (`tasks/R-003-review-privacy-it.md`) | review | decided (fix 013) | |
| R-004 | Review: English Home copy, switcher, hreflang, provisional choices and English publish gates (`tasks/R-004-review-english-home.md`) | review | decided (fix 014) | |
| R-007 | Review: English Formazione copy, provisional choices and publish gates (`tasks/R-007-review-english-formazione.md`) | review | decided (fix 015) | |
| R-008 | Review: English Privacy copy, provisional choices and publish gates (`tasks/R-008-review-english-privacy.md`) | review | decided (fix 016) | |
| R-005 | Review: sitemap, robots, llms.txt copy, favicons, deploy checks (`tasks/R-005-review-sitemap-llms.md`) | review | decided (fix 017) | |
| R-011 | Review: search pages copy, slugs, Servizi links, `llms.txt` lines (to be written when 026 is implemented) | review | planned | the six questions listed in `tasks/026-search-pages.md` |
| R-FINAL | Review session: all R-NNN one question at a time, then the single publish approval | review | in-progress | all seven reviews answered 2026-11-30; fix tasks done; the pipeline is ready: the **single publish approval** (production environment) is the only approval still to be given |

**Published 2026-12-01:** PR #4 and #6 merged, production run green, 12 pages live (fix: footer count 6 -> 12 in `deploy.yml`). Next steps below are renumbered from there.

**Next steps (saved 2026-11-30, end of day; step 1 done):**
1. PR #4 (task/022-multipage, commit fd41d83): check the CI on the last commit, look at the preview (Contatti without the second title), then the maintainer approves the merge; the merge creates a production run waiting for approval.
2. Task 026 (two search pages).
3. 024 Search Console/Bing DNS `TXT` (maintainer adds the records, I verify with dig and submit the sitemap).
4. 021 form, 025 Umami, 023 Uptime Kuma: each needs its own approval.
5. Optional: update `.claude/agents/release-ops.md`, which still describes the manual publish.

Blocked (need the maintainer; not deferrable): none for 020. Open for the maintainer: the production publish approval (R-FINAL); the Q3/plan check is closed by AD-009.
Follow-ups 021-024 above are not started; each needs the maintainer's DNS, secrets or server approval.
