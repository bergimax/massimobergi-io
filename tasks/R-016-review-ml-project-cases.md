# R-016 — Review: copy of the two personal ML project cards on Servizi (2026-12-18)
Status: answered (Q1-Q3 approved 2026-12-18; Q4 is the maintainer's GitHub action, no site change)
Type: review
Depends on: task 063 (the build proceeds with the provisional copy; commit ba7c722)
Labels: copy, cases

Context: D-057 and D-058 add two personal-project cards to the Servizi cases (it and en, `site/src/content/{it,en}/servizi.ts`, items 3 and 4). The text comes only from the public READMEs; no results, no figures, no cloud provider (D-057, D-058). One question at a time in the review session.

## Q1 Predictive maintenance card (it, en)
Problem, solution and status as published provisionally. The link now points to `github.com/bergimax/ml-zoomcamp-predictive-maintenance`. Check: wording, "Completato e online, con test del servizio e guida alla pubblicazione", and that the card may say the service is online (the README gives a live Render URL, which the site does not name).
Recommendation: approve.
**Answered 2026-12-18 (maintainer, chat): approved as is, including "online"; `provisional` marker removed.** Q2-Q4 still open.

## Q2 Futures volatility forecasting card (it, en)
Provisional text: four futures named (S&P 500 index, Nasdaq 100 index, WTI crude oil, gold), strictly temporal validation, Flask API in Docker with Kubernetes manifests, status "Completato: servizio provato in locale con Docker e Kubernetes". The cloud deployment is not mentioned because the README says it was documented but not run.
Recommendation: approve. Alternative: drop the four asset names and keep "quattro future".
**Answered 2026-12-18 (maintainer, chat): approved as is; `provisional` marker removed.** Q3-Q4 still open.

## Q3 Intro of the cases
"Due lavori per aziende, raccontati senza nomi, e due progetti personali con il codice pubblico." / English equivalent. Recommendation: approve.
**Answered 2026-12-18 (maintainer, chat): approved as is.** Q4 is the maintainer's own GitHub action.

## Q4 Repository description (not site copy)
The predictive-maintenance repo has an empty description and no topics on GitHub; adding them helps visibility (task 041 area). Your action on GitHub, no site change.

A rejected provisional choice opens a fix task (D-040).
