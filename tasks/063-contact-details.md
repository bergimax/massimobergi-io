# 063 — Public contact details
Status: ready-for-review
Type: build
Branch: `task/063-contact-details`

## Goal
Public email `info@massimobergi.io`; phone and PEC published too, on the maintainer's explicit instruction (specs.md D-054).

## Done
- `site.ts`: new email, phone, PEC. Footer, Contatti and Privacy (IT/EN) show them; `llms.txt` has the new email.
- No change to JSON-LD. Form delivery stays Gmail (D-029).

## Acceptance criteria
- [x] `npm run build` and `npm run check:all` pass.
- [ ] `bash ops/check-private-data.sh --tracked`: no new hits beyond the intended values.
- [ ] The maintainer approves; the `info@` mailbox must exist and receive mail before publishing.

## Added in the same task (maintainer, chat 2026-12-09)
- Home h1 without "a Brescia"; new texts of the three service cards and of the short bio; Chi sono two-column layout and links to the credentials (AI Dev Tools Zoomcamp added); Formazione intro and formats; Servizi lead "raccontati in modo anonimizzato".
- Fifth programme Informatica avanzata (D-055): topics are a draft to review.

## Added in the same task (maintainer, chat 2026-12-15)
- Servizi: third case card, predictive-maintenance ML project (personal, public GitHub repo), IT/EN; intro and lead updated. See D-057. Copy provisional.
