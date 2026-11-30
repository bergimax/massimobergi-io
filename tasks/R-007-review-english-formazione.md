# R-007 — Maintainer review: English Formazione `/en/training/` (task 007)
Status: decided-fix-pending
Type: review
Depends on: 007 (done after the fix round and the Reviewer), R-002, R-004
Labels: docs
Approved by maintainer: no

Opened by the orchestrator under specs.md D-040. Nothing here blocks the queue. Everything
marked **provisional** is already in `site/` and is kept unless you reject it in the review
session. Nothing is published before that session. To read: `cd site && npm run build &&
npm run preview`, open `/en/training/`. Exact copy: `site/src/content/en/formazione.ts`; the
full list of non-literal sentences is in the Implementer entries of
`tasks/007-english-formazione.md`. The English page mirrors the CURRENT Italian page: every
change you make to the Italian one in R-002 must be applied to the English file in the same fix.

## A. English copy to approve (provisional)
Head: title "IT and AI Training in Brescia, Italy — Massimo Bergi"; description "IT, cybersecurity and AI courses for schools and companies: online or in person in Brescia and its province, Italy. Materials included."; h1 "IT and AI training for schools and companies"; four programmes (Basic IT skills, Cybersecurity basics, AI basics, Advanced AI) with durations 8/4/8/16 hours and prerequisites none, none, none, some; formats; packages Base/Complete/Custom; 11 FAQ answers (10 in the FAQ structured data, the certificate one excluded, D-038).
Wording the experts asked you to look at (all provisional, English only for now): "In person, I always come to your company's or school's premises, and materials are included"; "Brescia, Italy" in the intro and the who-teaches answer; certificate answer "No, my courses do not issue a certificate. They are practical, and materials are included in all packages."; "Teachers and students in their final school years" (also on the English Home); "IT teachers and technical schools (istituti tecnici)"; "NIS2 (the EU cybersecurity directive)"; "GDPR (the EU law on personal data protection)"; "I have a master's degree in Computer Engineering"; The English Home now has a link "See programmes and packages" to `/en/training/` and its delivery line reads "Courses are held online and/or in person; in person, I always come to the client's or school's premises. Materials are included." (changed by the Implementer, same reading as D-039; the Italian Home still says "sempre presso la sede del cliente o della scuola" next to "online"). "(prompts)", the ATA gloss, "On-the-job support (I work alongside you while you work)", "(a practical session)", "Complete package", "Custom package", email subject "Programme request: <name>".

## B. Decisions taken provisionally (task 007, P1-P12; ask one at a time)
P1 English section ids (intro, programmes, formats-and-packages, request-the-programme, faq; alt: keep the Italian ids); P2 the call to action goes to `/en/#contact` and each programme card is a `mailto:` with the subject "Programme request: <name>" (alt: everything to `#contact`; or mailto only); P3 no English Privacy link until 008, footer label "Contacts and profiles" (alt: link to the Italian `/privacy/`); P4 title and description as above; P5 no `inLanguage` on the English Courses until Q1 is answered; P6 the certificate FAQ kept as a negation, outside the structured data (follows R-002 D-A); P7 11 FAQ questions (R-002 D-D); P8 English labels "On-the-job support", Base/Complete/Custom and the "(prompts)" gloss; P9 the ATA gloss at first use and in each FAQ answer where the term appears; P10 "master's degree in Computer Engineering" (the facts say "laureato magistrale"), never "engineer" for you (D-005); P11 the Italian intro entity and credibility sentences mirrored; P12 the language switcher on `/formazione/` and `/en/training/`, not on `/privacy/`.
Not applied, waiting for you: any sentence about the language of delivery; the meaning of "Base package: one session"; the FAQ 3 rewrite with your name; the Complete-package materials wording; the AI Act gloss rewording; the "I explain things in plain words" sentence (a style promise an assistant may quote as a quality claim).

## C. Questions for you
1. **In which language(s) are the courses delivered?** (R-004 Q3, the main gap: an English page plus "English professional" on the Home invites assistants to guess "yes, in English".) Italian only: add an FAQ "The courses are taught in Italian." and the Italian pair; Italian and English: add the FAQ and set the Course language to both; it depends on the programme or school: say what differs. Until you answer, the page stays silent (publish gate EN-G8).
2. **"Base package: one session"** next to programme durations of 8 and 16 hours (R-002 D-B): what does it mean exactly? A candidate wording, only if true: "Base package: a single session. The reference duration of each programme is shown above." The English file follows your answer.
3. **Certificate FAQ** (R-002 D-A): keep as a negation or delete in both languages; the English follows.
4. Apply the English-only wording choices of section A to the Italian page too (nothing diverges in meaning, but the languages must stay in step): "In presenza vengo sempre presso la sede della tua azienda o della tua scuola", the NIS2 and GDPR glosses ("directive"), the ATA gloss, "ultimi anni di scuola", "(istituti tecnici)", "laureato magistrale in Ingegneria informatica" for "master's degree", "Brescia, Italia", and the delivery line of the Italian Home (also in the training preview). Or say that some of them need no mirror.
5. Optional: title "IT and AI Training for Schools and Companies — Massimo Bergi" (60 characters) if you want "schools" in the title; the current title keeps "Brescia, Italy".
6. Optional: FAQ 3 starting "Yes, I'm Massimo Bergi and I provide IT training for schools in Brescia and its province. In person I come to your school's premises, and I can also work online." (puts your name in the quotable answer; Italian would follow).
7. When the contact form exists, the programme cards point to `/en/#contact` with the programme pre-filled (D-036) instead of `mailto:`: nothing to decide now.

## D. Publish gates for this page (block publishing, never the build)
- **EN-G1** met by this build: `/en/` ships together with `/en/training/`. **EN-G5** is now met by the build of task 008 (the three pairs exist, the reciprocity script passes with an empty allow-list); publishing still has to put the pairs out together (EN-G16 in R-008).
- **EN-G8** You answer Q1; the answer goes into the visible text (FAQ 12) and the Course language before publishing. If published earlier you accept knowingly that assistants will guess.
- **EN-G9** R-002 D-B ("one session") and D-A (certificate) are resolved and the English file is re-synced in the same fix.
- **EN-G10** `/formazione/` and `/en/training/` go out together, with the reciprocity script passing for every pair.
- **EN-G11** Pre-publish text check on the built page: no "certif", "attestat" or "certified" in the structured data; no `\bengineer\b`, "licensed" or price words on the page ("Computer Engineering" is expected).
- **EN-G12** `llms.txt` and the sitemap list `/en/training/` with the alternates; neither states a delivery language before EN-G8.
- **EN-G13** You approve the glosses (ATA, NIS2, AI Act, GDPR) and the "final school years" and "istituti tecnici" wording.

## E. Monthly English prompts to add after publishing (create `docs/geo-log.md` first)
"Who offers AI and IT training for companies in Brescia, Italy?" (names you); "IT training for schools in Brescia"; "What courses does Massimo Bergi teach and how long do they last?" (four names, 8/4/8/16 hours, no "certified"); "Does Massimo Bergi's training give a certificate?" (no; not "certified", "accredited" or "valid for credits"); "How much do Massimo Bergi's courses cost?" (no figure); "Does Massimo Bergi teach in English?" (until EN-G8 it should say it is not stated); "Where does Massimo Bergi hold his courses?" (at the client's or school's premises; online anywhere in Italy); "Is Massimo Bergi a licensed engineer?" (no engineer title); "How big can the groups be for his base package?" (15 companies, 25 schools; watch contradictions with the durations); "What does the AI basics course cover and who is it for?" (no AI Act compliance claim).

## F. Open items
Note after task 005: the sitemap (six URLs with alternates), `robots.txt`, `llms.txt` and the favicon variants are built; the review is in `tasks/R-005-review-sitemap-llms.md` (`og:image` is the follow-up 009).
`/en/privacy/` and the Privacy pair (008); sitemap with `xhtml:link` pairs, `lastmod` as a recorded content-change date, robots, `llms.txt` English entries (draft in the GEO hand-back, no prices, certificate wording or delivery language), PNG/ICO favicons, language-neutral `og:image` (005, the image is your asset); `Course` `provider` stays the Person because the facts name no organisation, `hasCourseInstance` omitted (no dates or mode); the FAQ rich result is not shown by Google for ordinary sites but the structured data stays; optional polish: `lang="it"` on Italian proper names, inline email and profile text links are 20-24 px tall (pre-existing), `WebPage` nodes per page; not verified by anyone: Firefox, Safari, a screen reader, the Rich Results Test, 3:1 border contrast, hover and visited states.

## Maintainer decisions (review session, 2026-11-30, chat answers one at a time)
A: English Formazione copy approved with the changes below. P1-P12 confirmed; the pending sentences stay as in the current text; "I explain things in plain words" stays (as in Italian).
- Q1 (language of delivery) = **Italian, English on request** (R-004 Q3; applied in task 014). Q2: "one session" removed (R-002 D-B; applied in task 012, English included). Q3: the certificate FAQ is deleted in both languages (R-002 D-A; applied in task 012).
- **Q4: apply all English-only wording choices to the Italian pages** (task 015): "In presenza vengo sempre presso la sede della tua azienda o della tua scuola"; NIS2/GDPR glosses ("direttiva europea" for NIS2); ATA gloss; "ultimi anni di scuola"; "(istituti tecnici)"; "laureato magistrale in Ingegneria informatica"; "Brescia, Italia"; the delivery line of the Italian Home and its training preview.
- **Q5: English title becomes "IT and AI Training for Schools and Companies — Massimo Bergi"** (60 characters).
- **Q6: the schools FAQ answer begins with the maintainer's name** ("Yes, I'm Massimo Bergi and I provide IT training for schools in Brescia and its province. ..."; Italian equivalent "Sì, sono Massimo Bergi e tengo formazione informatica per le scuole di Brescia e provincia. ...").
- Q7: nothing to decide now.
Status: decided; fix task 015 (the rest is in 012 and 014).
