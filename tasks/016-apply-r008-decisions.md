# 016 — Apply the R-008 decisions to the Privacy pages (location, glosses in both languages)
Type: build
Depends on: R-008 decisions (chat 2026-11-30); runs after 013 (same files)
Status: ready-for-review
Approved by maintainer: yes, for the items listed; publishing not approved; legal check still pending

## Changes
1. English `privacy.ts` section 1: controller location "Lumezzane (province of Brescia, Italy)" (body only; the footer is set in task 014).
2. English EU gloss: "(the Union of countries that Italy belongs to)" (replace the vaguer gloss wherever it appears).
3. Italian `privacy.ts`, mirroring the English glosses: "salvo che diventino un incarico (un lavoro che svolgo per te)"; section 6 "cioè un lavoro che svolgo per te" after "incarico"; "il motivo che rende lecito usare i tuoi dati"; "il GDPR (Regolamento generale sulla protezione dei dati)"; "(un honeypot)"; snapshots "copie complete del server in un dato momento". Take the exact English counterparts from `en/privacy.ts` and keep them equivalent; do not touch anything else (task 013 owns the R-003 edits).
4. `updated.date` untouched (G6). No retention figures (C2).

## Acceptance criteria
- Build, check 0/0/0, check:seo 0, html-validate, reciprocity exit 0; the sitemap `lastmod` guard passes (equal dates); parity script and a key-facts assertion (EN-G19) pass on the Privacy pair; only the two Privacy pages differ in `dist/`; every changed string listed in both languages.
- No JSON-LD on Privacy; no private data; informal "tu".

## Reports
- Implementer (2026-11-30): done. Files changed: `site/src/content/it/privacy.ts`, `site/src/content/en/privacy.ts` only. Changed strings (English / Italian):
  1. EN section 1: "...freelance IT and AI consultant in Lumezzane (BS)." -> "...in Lumezzane (province of Brescia, Italy)." (Italian unchanged: "Lumezzane (BS)"; the footer is task 014).
  2. EN EU gloss: "(the group of countries Italy belongs to)" -> "(the Union of countries that Italy belongs to)" (the only EU gloss in the file); Italian "(i Paesi dell'Unione di cui fa parte anche l'Italia)" unchanged.
  3. Italian glosses mirrored from the English file: lead "salvo che diventino un incarico." -> "salvo che diventino un incarico (un lavoro che svolgo per te)." (EN already "(work I do for you)"); section 6 "Se la richiesta diventa un incarico, conservo..." -> "...un incarico, cioè un lavoro che svolgo per te, conservo..." (EN "that is, work I do for you"); "il motivo che rende lecito il trattamento" -> "il motivo che rende lecito usare i tuoi dati" (EN "the reason that makes it lawful for me to use your data"); "Secondo il GDPR, il regolamento UE..." -> "Secondo il GDPR (Regolamento generale sulla protezione dei dati), il regolamento UE..." (EN "GDPR (General Data Protection Regulation)"); "un campo trappola che le persone non vedono" -> "...non vedono (un honeypot)" (EN "(a honeypot)"); "snapshot, cioè fotografie dell'intero server" -> "snapshot, cioè copie complete del server in un dato momento" (EN "full copies of the server at a given moment").
  4. `updated.date` untouched (2026-11-29 in both; the lastmod guard of `check:seo` passes); no retention figures added.
  - Checks (in `site/`, VAT unset): build ok; `npm run check` 0/0/0; `npm run check:seo` exit 0; html-validate six pages exit 0; xmllint ok; reciprocity exit 0; structure parity and digit multiset on all pairs, plus the Privacy section-by-section parity script of task 008: 0 differences; key-facts assertion (EN-G19, scratchpad `s011/keyfacts016.py`): 21 facts, each present in both languages (12-month rule, direct emails, Google copies, optional organisation and phone, "non comunico"/"disclose", the six glosses, location, Umami address, one-month reply, providers, Garante). `diff` of `dist/` against the pre-task build: only `privacy/index.html` and `en/privacy/index.html`. No JSON-LD on either Privacy page (unchanged).
- Tester:
- Reviewer:

- Combined review of 009 and 011-017 (2026-11-30): Tester PASS, SEO APPROVE, GEO APPROVE, Reviewer APPROVE, no P1/P2; the reports are pasted at the end of `tasks/009-og-image.md`; open decisions in `tasks/R-009-final-end-check.md`.
