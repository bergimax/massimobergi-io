# R-015 — Review: local visibility in Brescia, Google profile and reviews (2026-12-06)
Status: waiting-maintainer
Type: review
Depends on: task 060 (the build part proceeds with the provisional options; nothing here stops it)
Labels: seo, geo

Context: the competitor shows a 5.0 Google rating with 10 reviews and a physical address. This site may use neither until the facts below exist (D-013, D-022, D-028). One question at a time in the review session; no wording is proposed for anything that has no fact behind it.

## Q1 Google Business Profile: does one exist?
Facts needed: yes/no; verified or not; business name and category as shown; whether the address is hidden (a service-area profile without a public address, if the platform allows it for your case: please check in your account, I have not verified it). Public link to the profile.
Why: it is the main local signal and the source of reviews; the site cannot mention it without the fact.
Recommendation: create or verify it as a service-area business for "Brescia e provincia", with no street address shown (consistent with D-008, D-028). The site would then link it only if you confirm the URL (Q2).
Task 060 proceeds without it. Answer feeds a later task `local-profile-link`.

## Q2 May the site link the Google profile?
If Q1 is yes: link in the footer or Contatti and `sameAs` in the JSON-LD, with your URL. Recommendation: yes once the profile is verified. Alternative: no link.

## Q3 Reviews: how many exist, from whom, and do you want them shown?
Facts needed: number and average rating as shown by Google today, permission from each reviewer to quote the text, whether any is from a school or company you may name (named clients are Missing; D-023 for Gallo S.p.A.).
Options: (a) no reviews on the site, only the Google link (Q2); (b) a short block quoting real reviews with source and date, after you give the text; (c) `aggregateRating` in the schema: not recommended: Google's rules need reviews visible on the page and a rating that is not self-written, and a wrong rating is a false claim.
Recommendation: (a) until at least a few public reviews exist; then (b) with your approval. This reopens D-013/D-022 ("No Testimonianze until real content"): a new Decided row would be needed for (b) or (c); the task is `blocked` until then.

## Q4 Street address
D-028 waits for the accountant's answer on whether the full address is legally required. If yes, a new decision supersedes D-028. Recommendation: keep city only; a visible street address also exposes private data (hard rule 1). Not changed by task 060.

## Q5 Phone / WhatsApp
The competitor stresses fast WhatsApp/phone contact. "Public phone / WhatsApp" is Missing in the facts sheet and a phone is private data. Do you want a public number for business use (a separate number, not the personal one)? Recommendation: only if you create a business-only number; otherwise keep the form and the email (reply within 24 working hours). Not done by task 060.

## Q6 Third case / case study
Only two anonymous cases exist (D-030, D-034). A longer case study needs a true, shareable project (what you built, stack, duration, what you may say), or Gallo S.p.A.'s written permission (D-023). Recommendation: wait for a real third case; do not expand the two existing ones with invented detail.

## Q7 Copy of task 060, B1/B2 (Contatti and territory sentences), it and en
Presented in the report of task 060 with old and new text. **Answered 2026-12-06 (maintainer, chat): approved**, including Country "Italia"/"Italy" in areaServed. Q1-Q6 still open.

## Not copy
Reviews are asked from real clients by you, on Google, outside the site; the site never asks or incentivises them. LinkedIn and GitHub bios (task 041) stay as planned.
