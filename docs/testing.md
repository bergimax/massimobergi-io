# Checks before publishing

The site is static, so quality is checked with content and web checks. Run them on the
build output (`site/dist/`, after `npm run build`) and, after publishing, on the live URL.

| Check | What it covers | How |
|---|---|---|
| Links and anchors | No broken internal links or anchors, both languages | A link checker, or `grep` of `href` plus a manual pass |
| HTML validity | Valid markup, one `<h1>`, `lang` set, alt text on images | W3C validator or equivalent |
| Sitemap and robots | `sitemap.xml` valid, lists every page, hreflang alternates | `xmllint --noout sitemap.xml`; `npm run check:seo` |
| hreflang | `it`, `en`, `x-default`, reciprocal | `npm run check:hreflang` on the build (the `curl -s <url> \| grep -io '<link rel="alternate"[^>]*>'` command stays for the live site) |
| Structured data | JSON-LD parses and matches visible text | Extract the JSON and run `python3 -m json.tool` |
| Performance and accessibility | Core Web Vitals in the good range, contrast, keyboard use | Lighthouse (when available) |
| Facts | Only *Confermato*, public values; no prices; no "Ingegnere"/"Ing." | See below |
| Private data | No tax identifiers, PEC, phone or street address in files | `bash ops/check-private-data.sh --tracked` (tracked files; run before every commit; also the first CI step) |

## Server services (task 030; run locally, no VPS)

```bash
cd form-api && python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest -q && .venv/bin/ruff check .       # 50 tests, no network
cd .. && bash ops/install/test-install.sh                      # install script against a fake root with stub binaries (bash -n, shellcheck via local binary or docker, dry run, apply twice, Caddy restore, rollback)
(cd ops/umami && POSTGRES_PASSWORD=x APP_SECRET=y docker compose config -q)
(cd ops/uptime-kuma && docker compose config -q)
systemd-analyze verify --man=no ops/form-api/*.service ops/form-api/*.timer   # only "command not executable" for paths that exist on the VPS is expected
```

`caddy validate` of `ops/caddy/` (snippet, production block, stats block concatenated in one file): `docker run --rm -v <dir>:/c:ro caddy:2 caddy validate --config /c/Caddyfile`.
The site checks run in **both flag states**: the committed one (`npm run build && npm run check:all`) and the form-and-analytics-live one, `PUBLIC_FEATURES_TEST=live npm run build && PUBLIC_FEATURES_TEST=live npm run check:all` (local only, never in CI or in the deploy; it uses a dummy website ID). The `check:seo` group "form and analytics flags" compares `dist/` with `src/content/features.ts`: a feature that is off leaves no `<form`, no `api/contact`, no `stats.massimobergi.io` link or script (the Privacy pages name the host as plain text), and a feature that is on is complete (six D-036 fields plus consent and honeypot with the same structure in both languages, consent label linking to Privacy, one deferred Umami script, form script inline, under 3 KB, only on the two Contatti pages, no cookie or web storage).

## Content checks (run on `site/dist/`)

```bash
grep -rniE 'ingegnere|\bing\.' site/dist/        # forbidden title: expect no output
grep -rniE '€|\beuros?\b|prezz|\bprice' site/dist/ # prices are not public: expect no output (word boundary so that "europea"/"European" does not match)
grep -rniE 'DA COMPILARE|ipotesi' site/dist/ # placeholders from the facts sheet: expect no output
grep -rniE 'attestat|certificat' site/dist/ # D-041: expect only the Chi sono certifications label ("Certificazioni principali" / "Main certifications": the maintainer's own third-party certifications)
grep -rniE '<form|api/contact' site/dist/   # committed flags (false): expect no output
grep -rnoiE '.{0,20}engineer.{0,20}' site/dist/ # expect only "Computer Engineering" and the case role "AI Engineer", never a title for the person
```

Check the contact details and the legal footer by hand against the facts sheet.

## Pre-publish command

Run in `site/`, after `npm ci` once:

```bash
npm run build
npm run check:all
```

`check:all` runs, in order and stopping at the first failure: `astro check` (types, 0 errors), `check:seo` (sitemap with sixteen entries, robots, `llms.txt` with its per-page clauses, favicons, Open Graph card, the Home WebSite JSON-LD node, page-level content rules, the groups added by task 022: header menu on every page, title and description length and uniqueness, one `h1` different from every `h2`, light Home without the moved sections and without links to removed anchors, JSON-LD node types and visible values per page) and the group added by task 026 for the two search pages under Servizi (target words in title and h1, `WebPage`/`Service` JSON-LD, links to Servizi, to the other page and to Contatti, no "40 people use it" sentence, no script but JSON-LD, Servizi links to both), `check:hreflang` (hreflang `it`/`en`/`x-default` reciprocal on all sixteen pages, exactly the sixteen pages and eight pairs of D-012/D-047, the language-switcher link and the footer Privacy link), `check:parity` (Italian and English pages have the same structure and the same numbers on the eight pairs, plus extra checks on the Privacy pair; it compares structure and numbers, not wording, so the Reviewer still reads the copy diff) and `check:keyfacts` (21 key facts of the Privacy policy are present in both languages; when the approved Privacy copy changes, the matching phrase in `site/scripts/check-keyfacts.mjs` changes in the same task). It reads `dist/`, so build first. It does **not** replace the other rows of the table (links and anchors, HTML validity, full structured-data validation, Lighthouse, the content greps below, `xmllint`, the live checks): run those as before.

## In CI (GitHub Actions)

`.github/workflows/ci.yml` runs on every pull request and every push to `main` or `task/**`, and is called by the deploy workflow. In order: the private-data scan, `node -v` equal to `site/.nvmrc`, `npm ci --ignore-scripts`, a build **without** the footer number, `npm run check:all`, the content greps above, `xmllint --noout` on `sitemap.xml`, `html-validate` (rules in `site/.htmlvalidate.json`) and `linkinator` (internal links and anchors). After a deploy, `ops/deploy/post-deploy-checks.sh --preview <url>` or `--production <url> <dist>` checks the live answer (status, headers, `X-Robots-Tag`, content types, `robots.txt` and the other files identical to the build; the preview must answer 401 and serve the exact disallow-all `robots.txt`). A failing step blocks the deploy; never weaken a check to pass it.

## Rules

- A fix for a defect found on the live site comes with a check that would have caught it.
- Do not weaken a check to make it pass.
- Never commit private files (LinkedIn export, tax data) to run a check.
