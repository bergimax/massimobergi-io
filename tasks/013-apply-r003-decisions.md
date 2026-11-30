# 013 — Apply the R-003 decisions to the Privacy pages (Italian and English) and the Home contact link
Type: build
Depends on: R-003 decisions (chat 2026-11-30); runs after 011 and 012 (Home content file)
Status: ready-for-review
Approved by maintainer: yes, for the items listed (answers in R-003); publishing not approved

## Changes
1. Privacy IT (`site/src/content/it/privacy.ts`) and EN (`site/src/content/en/privacy.ts`), same facts in both:
   a. "non cedo" -> "non comunico" (EN "I do not disclose" or the closest accurate rendering: check the English text and say which wording you chose).
   b. Add: "Le copie che Google conserva della casella seguono le sue regole." (EN equivalent) where the mailbox retention is described.
   c. State that the "organizzazione" field of the contact form is optional (like the phone).
   d. Add one sentence: emails sent directly to the public address are also kept for 12 months (same period as form requests; place it where the 12-month rule is stated, and keep the "In breve" lead consistent).
   e. Q2 and Q5 stay unchanged (professional check).
2. Home contact section (`it/home.ts`, `en/home.ts`): a link "Come tratto i tuoi dati" (EN "How I handle your data") to `/privacy/` (EN `/en/privacy/`), placed near the contact details/form note; no other Home change (Home is also touched by task 011: apply on top of its result).
3. `updated.date` of both Privacy files is NOT changed (set at approval, G6).
Out of scope: gates G1-G6, any figure for logs/statistics/snapshots (stay "periodo limitato" etc.).

## Acceptance criteria
- Build, `npm run check` 0/0/0, `npm run check:seo` exit 0, html-validate, reciprocity script exit 0; the sitemap `lastmod` build guard still passes (both dates equal).
- `diff` of `dist/` against the pre-task build: only the two Privacy pages and the two Homes; each changed string listed in both languages.
- Italian informal "tu"; no prices, no private data; D-038, testing.md greps pass; the Privacy pages still have no JSON-LD.
- The English page carries every decision (EN-G14, EN-G19).

## Reports
- Implementer (2026-11-30): done. Files changed: `site/src/content/it/privacy.ts`, `site/src/content/en/privacy.ts`, `site/src/content/it/home.ts`, `site/src/content/en/home.ts`, plus the small type/component addition the link needed: `site/src/content/types.ts` (optional `privacyLink` on `Contact`) and `site/src/components/Contact.astro` (renders it as a `meta` line under the reply-time line). Changed strings (Italian / English):
  - a. "Non cedo i tuoi dati a nessun altro." -> "Non comunico i tuoi dati a nessun altro." / "I do not give your data to anyone else." -> "I do not disclose your data to anyone else." (chosen: "disclose", the closest rendering of "comunicare" and the same verb as the authorities sentence "may be disclosed").
  - b. Section "Per quanto tempo conservo i dati", first paragraph, added at the end: "Le copie che Google conserva della casella seguono le sue regole." / "The copies that Google keeps of the mailbox follow its own rules."
  - c. Form data list: "organizzazione;" -> "organizzazione, solo se vuoi indicarla (è facoltativa);" / "organisation;" -> "organisation, only if you want to give it (it is optional);".
  - d. Same paragraph, new sentence: "Anche le email che mi scrivi direttamente all'indirizzo pubblico le conservo 12 mesi dall'ultimo contatto, poi le cancello dalla mia casella." / "I also keep emails you send directly to my public address for 12 months from the last contact, then I delete them from my mailbox." The "In breve" lead of the intro now reads "Conservo per 12 mesi dall'ultimo contatto le richieste del modulo e le email che mi scrivi direttamente, salvo che diventino un incarico." / "I keep form requests and emails you write to me directly for 12 months from the last contact, unless they become an engagement (work I do for you)." The meta description (requests kept 12 months) is unchanged.
  - e. Q2 and Q5 untouched (professional check).
  - Home contact section, under "Ti rispondo entro 24 ore lavorative. La prima chiamata è gratuita.": link "Come tratto i tuoi dati" -> `/privacy/` / "How I handle your data" -> `/en/privacy/`.
  - `updated.date` of both files untouched (2026-11-29, equal; the `check:seo` lastmod guard passes). Privacy pages still carry no JSON-LD (grep count 0 on both).
  - Checks (in `site/`, VAT unset): build ok; `npm run check` 0/0/0; `npm run check:seo` exit 0; html-validate six pages exit 0; xmllint ok; reciprocity exit 0; parity/digit multiset on the three pairs: 0 differences (Privacy digits 12 x3, 2026, 29 on both). `diff` of `dist/` against the pre-task build: only `index.html`, `en/index.html`, `privacy/index.html`, `en/privacy/index.html`; every changed string is listed above. Greps of `docs/testing.md`: the only line printed is the known "europea" false positive from task 012.
- Tester:
- Reviewer:

- Combined review of 009 and 011-017 (2026-11-30): Tester PASS, SEO APPROVE, GEO APPROVE, Reviewer APPROVE, no P1/P2; the reports are pasted at the end of `tasks/009-og-image.md`; open decisions in `tasks/R-009-final-end-check.md`.
