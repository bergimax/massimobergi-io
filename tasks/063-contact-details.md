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
