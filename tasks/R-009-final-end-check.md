# R-009 — Final end check after tasks 009 and 011-017
Status: decided-fix-pending
Type: review
Depends on: 009, 011-017 (Tester PASS, SEO, GEO, Reviewer APPROVE)
Approved by maintainer: no

Opened by the orchestrator under specs.md D-040. Questions are asked one at a time in the chat; the answers are recorded at the end of this file and applied in a last small fix task. Source: the combined reports at the end of `tasks/009-og-image.md`.

## Questions (recommendation first)
1. Card design (D-045): approve the look (white on #0b7a70, DejaVu Sans, left-aligned) or change colour/ image.
2. og:image alt strings name Brescia while the card does not: keep.
3. Home training preview: two buttons go to `/formazione/` ("Richiedi il programma e il preventivo", "Vedi programmi e pacchetti"): remove one, or point the call back to `#contatti`.
4. Course-language sentence wording (IT/EN) and a FAQ "In che lingua si tengono i corsi?" (GEO P3-1; FAQ 10 -> 11).
5. GDPR wording on Formazione ("la legge europea"/"the EU law") vs Privacy ("il regolamento UE"): align on "il regolamento europeo sulla protezione dei dati personali" / "the EU regulation on personal data protection".
6. "(istituti tecnici)": plain in Italian, glossed in English on page and Home.
7. English Home delivery line: "your company's or school's premises".
8. Italian Home description double comma: "a Brescia e provincia (Italia), in presenza e da remoto".
9. English Privacy title "Privacy Policy" vs h1 "Privacy policy": make both "Privacy policy".
10. `url` on the Formazione item of `hasOfferCatalog` (GEO P3-5).
11. "Una sessione" also removed from the formats FAQ: keep.
12. Not recommended / defer: "Non pubblico un listino" (GEO P3-6), visible last-updated date on Formazione (GEO P3-8), Formazione title asymmetry, per-service pages (SEO P2, after Search Console data), Google Business Profile (after publishing).
13. Facts sheet: the maintainer updates `build/facts.md` source (free quote on AI, course language, place wording, "casi descritti senza nomi di clienti", "Base: one session").

## Maintainer decisions
- 1. Card design approved as it is (white on #0b7a70, DejaVu Sans, left-aligned); alt strings kept (they name Brescia).
- 3. Home training preview: **remove** the button "Richiedi il programma e il preventivo" (EN equivalent); "Vedi programmi e pacchetti" stays.
- 4. Course-language sentence approved as written; **add FAQ** "In che lingua si tengono i corsi?" -> "I corsi si tengono in italiano; in inglese su richiesta." / "In which language are the courses taught?" -> "The courses are taught in Italian; in English on request." (FAQ 10 -> 11, also in the FAQPage markup).
- 5. **GDPR wording aligned** on "il regolamento europeo sulla protezione dei dati personali" / "the EU regulation on personal data protection" on the Formazione pages (and in the Course descriptions); Privacy already says regulation.
- 6/7/8. **Applied:** Italian "istituti tecnici" without parenthesis, English "IT teachers and Italian technical secondary schools (istituti tecnici)" on the Formazione page and on the English Home; English Home delivery line "your company's or school's premises"; Italian Home description "a Brescia e provincia (Italia), in presenza e da remoto".
- 9/10/11. **Applied:** English Privacy title and h1 both "Privacy policy"; `url` on the Formazione item of `hasOfferCatalog` (`/formazione/`, `/en/training/`); "una sessione" stays removed from the formats FAQ.
- 12. Deferred, no change: "Non pubblico un listino"; visible last-updated date on Formazione; Formazione title asymmetry; per-service pages (after Search Console data); Google Business Profile (after publishing).
- 13. Facts sheet: the maintainer updates `build/facts.md`'s source (free quote on AI, course language, place wording, "casi descritti senza nomi di clienti", "Base: one session").
Status: decided; fix task 019 (copy) and 018 (tooling).
- Follow-up answers (chat 2026-11-30, "OK" to the two points raised by the Implementer of 019): Italian keeps "istituti tecnici" alone (no "scuole tecniche"); the English Privacy head title stays "Privacy policy — Massimo Bergi" (brand suffix kept, h1 "Privacy policy").
