# 052 — Visibility check 2026-12-06, second run

Type: visibility (seo-tester + geo-tester, live site, read-only). Status: done; proposals filed as tasks 053-058 and review R-014.
Context: run after the publishes of 2026-12-06 (Home intro, Consulenza IT e revamping, case cards, header, titles) and after the maintainer verified Search Console and Bing and set the GitHub bio.

## Summary
- No P1/P2 defect. 16 URLs 200, canonical and hreflang reciprocal, no cloaking (browser, Googlebot, Bingbot and 10 AI user agents get identical bytes), JSON-LD valid and equal to visible text, no price, llms.txt links 200 (LinkedIn 999 = login wall).
- D-051 wording is live everywhere; no "assistenza", "helpdesk" or "ticket" outside the internal `?tipo=assistenza-it` parameter.
- GitHub bio now matches the site (checked with the GitHub API).
- Not found by any of 8 SEO queries and 9 GEO prompts, nor by `site:` or the name. Tool is a web-search proxy, not Google/Bing; real index status comes from Search Console and Bing (not verified). Hypothesis: not indexed yet, no external signals.
- Competition on the six D-037 targets is directories, universities, large publishers; realistic early targets are the brand name and long-tail queries.
- Not verified: Lighthouse, new header on a phone, LinkedIn, hreflang reciprocity beyond the SEO tester's check, Search Console/Bing data.

## Findings
P1 index status (maintainer: read Search Console and Bing in 1-3 weeks). P2 competition on the targets; no external signals found. P3 `no-cache` on assets; Home H1 without the city; Home card merges two services (consistent with visible text); `inLanguage` left as decided (D-042).

## Proposals -> tasks
See `tasks/QUEUE.md` rows 053-058 and `tasks/R-014-review-visibility-second-run.md`. Prompt table: `docs/geo-log.md`.

## Reports
Full reports were returned in the chat session of 2026-12-06 (seo-tester, geo-tester).
