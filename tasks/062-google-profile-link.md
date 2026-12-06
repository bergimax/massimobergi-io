# 062 — Link the Google Business Profile from the site
Status: ready-for-review (URL used as given by the maintainer; public copy is only the label "Google")
Type: build
Depends on: R-015 Q1/Q2 (the maintainer created the profile on 2026-12-06 and asked to use the link as it is)
Labels: seo, geo
Branch: `task/062-google-profile-link`

## Goal
The site points to the maintainer's Google Business Profile and the structured data says the profile belongs to the business.

## Done
- `site/src/content/site.ts`: new value `googleProfile` = the share link given by the maintainer (`https://share.google/kwo9dVdmBYMW78Dnu`). Used as given on his instruction. Recorded risk: a short share link can change or expire, and could not be resolved to the Maps profile from the command line, so it is unverified that it points to the profile; the stable Maps URL would be safer.
- Footer (every page, both languages) and the profiles list of Contatti: one more link labelled "Google", same style as LinkedIn and GitHub (brand names, no translation needed).
- JSON-LD: `sameAs: [googleProfile]` on the `ProfessionalService` of the Home and of Contatti (same `@id`). The Person keeps LinkedIn and GitHub.
- Not touched: `llms.txt` (its check allows only the internal pages, LinkedIn and GitHub as links), reviews, ratings, address, phone.

## Acceptance criteria
- [x] The link is present in the footer and Contatti, both languages, with `rel="noopener"`.
- [x] `sameAs` of the `ProfessionalService` holds the profile on Home and Contatti.
- [x] No review, rating, street address, phone or other new data.
- [x] `npm run build` and `npm run check:all` pass (exit 0).
- [ ] `bash ops/check-private-data.sh --tracked`: 0 hits (run before commit).
- [ ] The maintainer approves; publishing follows D-040 and the `production` approval.

## Open
- R-015 Q3 (reviews on the site) and Q4 (street address) unchanged. If the share link stops working, replace `googleProfile` in `site.ts` with the stable Maps URL.
