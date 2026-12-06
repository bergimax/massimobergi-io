# GEO log

Prompt tests on the live site, by the geo-tester. Results come from WebSearch, not from chat assistants.

## 2026-12-06 (first entry, after the publish of 2026-12-02)

Access: robots.txt allows all; 10 user agents x 5 URLs, all 200 with identical bodies. llms.txt: 16 links, all 200. No JavaScript needed for the core text. No wrong or forbidden fact found.

| Date | Prompt | Entity or site named | Accuracy | Wrong claims and source |
|---|---|---|---|---|
| 2026-12-06 | chi è Massimo Bergi consulente IT e AI Brescia | No | n/a | None |
| 2026-12-06 | consulente IT e AI a Brescia | No | n/a | None about us |
| 2026-12-06 | corsi di AI per aziende a Brescia | No | n/a | None about us |
| 2026-12-06 | AI aziendale on-premise o cloud: chi può aiutarmi a Brescia? | No | n/a | None about us |
| 2026-12-06 | Massimo Bergi IT and AI consultant Brescia training for schools (EN) | No | n/a | None about us |
| 2026-12-06 | WebFetch github.com/bergimax | Name only | Correct, but no bio, location or title | The profile gives no role |

Open points: the site was never found by name (hypothesis: not yet indexed, no external signals); GitHub bio is empty; LinkedIn not checked (login wall). Re-run in 2 to 4 weeks, adding "formazione AI scuole Brescia" and "sicurezza informatica dipendenti Brescia".

## 2026-12-06 (second run, after Home hero, D-051 and the GitHub bio)

Access: robots.txt allows all; 10 user agents x 5 URLs, all 200 with identical bodies. llms.txt: 15 site links 200 (LinkedIn 999 = login wall). JSON-LD present and equal to the visible text. Results come from WebSearch, not from chat assistants.

| Date | Prompt | Entity or site named | Accuracy | Wrong claims and source |
|---|---|---|---|---|
| 2026-12-06 | formazione AI scuole Brescia | No | n/a | None about us |
| 2026-12-06 | sicurezza informatica dipendenti Brescia corso | No | n/a | None about us |
| 2026-12-06 | consulenza IT Linux Windows Brescia | No | n/a | None about us |
| 2026-12-06 | revamping sistemi obsoleti aziende Brescia | No (industrial revamping and legacy modernisation results) | n/a | None about us |
| 2026-12-06 | chi è Massimo Bergi consulente IT e AI Brescia | No | n/a | None |
| 2026-12-06 | consulente IT e AI a Brescia | No | n/a | None about us |
| 2026-12-06 | AI aziendale on-premise o cloud Brescia chi può aiutarmi | No | n/a | None about us |
| 2026-12-06 | freelance IT and AI consultant Brescia training for schools (EN) | No | n/a | None about us |
| 2026-12-06 | massimobergi.io | No | n/a | None |
| 2026-12-06 | GitHub profile (API) | Yes | Correct: bio "Consulente IT e AI · Brescia", location Brescia, site link | None; the empty bio is resolved |

Open points: not found by name or by topic (hypothesis: not indexed yet, few external signals). LinkedIn not checked. Re-run in 2 to 4 weeks with the same 9 queries plus Search Console and Bing data.
