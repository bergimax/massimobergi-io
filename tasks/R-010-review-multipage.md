# R-010 Review: multi-page structure, provisional copy
Type: review
Status: answered (maintainer, in chat)
Task: tasks/022-multipage-structure.md (branch `task/022-multipage`, PR to `main`; nothing published)

The moved copy (services, how I work, cases, about, contact) is unchanged from the approved Home. Everything below is new and `provisional` (D-040). Ask one question at a time, grouped by page.

## Copy to approve (IT / EN)
- Menu aria-label: "Menu principale" / "Main menu".
- Home: section title "Cosa faccio" / "What I do"; card 3 title "Assistenza IT e sviluppo software" / "IT support and software development"; card links "Scopri l'implementazione AI", "Vedi la formazione", "Scopri assistenza e sviluppo" / "Explore AI implementation", "See the training", "Explore IT support and development"; note title "Chi sono" / "About me"; note link "Leggi il mio percorso" / "Read about my career".
- Servizi: title "Servizi AI, IT e software a Brescia — Massimo Bergi" / "AI, IT support and custom software services in Brescia"; description "Implementazione AI, assistenza e consulenza IT e sviluppo software su misura per le aziende di Brescia e provincia. Preventivo gratuito." / "AI implementation, IT support and consulting and custom software development for companies in Brescia and its province. Free quote."; h1 "Servizi" / "Services"; lead "Cosa faccio per le aziende, come lavoro e due progetti raccontati senza nomi." / "What I do for companies, how I work and two projects told without names."; CTA title "Parliamone" / "Let's talk"; CTA lead "Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita." / "Send me a couple of lines about what you need: the first call is free."
- Chi sono: title "Chi sono — Massimo Bergi, Consulente IT e AI" / "About — Massimo Bergi, IT and AI Consultant"; description "Laureato magistrale in Ingegneria informatica, oltre dieci anni di esperienza tecnica. Competenze e percorso di Massimo Bergi, consulente IT e AI." / "Master's graduate in Computer Engineering, more than ten years of technical experience. Skills and career of Massimo Bergi, IT and AI consultant."; h1 = existing "Chi sono" / "About".
- Contatti: title "Contatti — Massimo Bergi, Consulente IT e AI" / "Contact — Massimo Bergi, IT and AI Consultant"; description "Scrivi a Massimo Bergi, consulente IT e AI a Brescia: la prima chiamata è gratuita e la risposta arriva entro 24 ore lavorative." / "Write to Massimo Bergi, IT and AI consultant in Brescia: the first call is free and he replies within 24 working hours."; h1 "Contattami" / "Get in touch"; lead "Scrivimi due righe su cosa ti serve: la prima chiamata è gratuita." / "Send me a couple of lines about what you need: the first call is free."
- `llms.txt` lines of Home, Servizi, Chi sono, Contatti (both languages), in `site/public/llms.txt`.

## Decisions (option taken = provisional)
1. All copy above. Alternative: maintainer rewrites; a rejection opens a fix task.
2. Per-programme request buttons on Formazione keep `mailto:` with the programme in the subject until the form (task 021) is live; the section CTA goes to `/contatti/`. Alternative: all buttons to `/contatti/` without the programme. Future contract for 021: `/contatti/?richiesta=formazione&programma=<id>`.
3. Sitemap priorities 1.0 / 0.9 / 0.8 / 0.6 / 0.6 / 0.3.
4. Home structured data lists only "Brescia e provincia" as area (visible on the Home). Add a visible territory sentence if Lombardia and Italia should be machine-readable too (needs copy approval).
5. Servizi has no `areaServed` in the markup (no visible territory text there).
6. "AI aziendale on-premise o cloud" and "sviluppo software su misura Brescia" get no page of their own yet; decide after Search Console data.
7. Contatti h1 "Contattami" sits over the h2 "Contatti" and a "Parliamone" intro: acceptable or reword.

## Maintainer answers (chat)
1. Copy: approved as is. 2. Formazione buttons: keep `mailto:`. 3. Sitemap priorities: approved. 4. Territory: only "Brescia e provincia". 5. Servizi without `areaServed`: approved.
6. Pages for "AI aziendale on-premise o cloud" and "sviluppo software su misura Brescia": **create now**, as a separate task (not in PR #4; copy to be approved by the maintainer).
7. Contatti: **reworded**: single title "Contattami" / "Get in touch"; the h2 "Contatti" and the "Parliamone" intro are removed (done in PR #4; the section keeps an accessible name via aria-label).

## Publishing
Not part of this review: merge and the single production approval stay with the maintainer.
