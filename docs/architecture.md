# Architecture

```
Browser ──HTTPS──▶ Caddy (Hostinger VPS, Debian 13) ──▶ /var/www/massimobergi.io/current  (symlink to releases/<commit>)
DNS (Hostinger):   A  @   → VPS      CNAME  www → massimobergi.io      A  preview → VPS
```

## Web server

Caddy serves the static site, obtains and renews the Let's Encrypt certificates
automatically and compresses responses. Configuration: `/etc/caddy/Caddyfile`.

- `massimobergi.io` serves `/var/www/massimobergi.io/current` (`file_server`, zstd/gzip). `current` is a symlink to a release directory `releases/<commit SHA>/`; switching it is atomic.
- `preview.massimobergi.io` serves `/var/www/preview/current` the same way, behind HTTP basic auth (only the bcrypt hash is in the server's Caddyfile, never in the repository), with `X-Robots-Tag: noindex, nofollow`. `/robots.txt` is answered by Caddy itself (disallow-all). Source of the block with placeholders: `ops/caddy/preview.caddy`.
- `massimobergi.io/**/index.html` redirects (301) to the directory URL, so every page has one URL; the post-deploy check fails the publish without this rule. Source of the production blocks: `ops/caddy/production.caddy`.
- `www.massimobergi.io` redirects permanently to the apex domain.
- Response headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`.

## DNS

Managed at Hostinger: an `A` record for `@` pointing to the VPS, a `CNAME` for `www` and an `A` record for `preview`.
No `AAAA`, `MX` or `TXT` records yet. Planned: SPF/DMARC records, search-console
verification, and `MX` records if a professional mailbox is activated.

## Server security

- SSH: key-only login for the `bergimax` user; root login and password login disabled.
- UFW firewall: only ports 22, 80 and 443 open.
- fail2ban on SSH (ban after 5 failures); unattended security updates enabled.
- A `deploy` user with no sudo and no interactive shell. Two SSH keys (preview, production), each in `authorized_keys` with a forced command (`deploy-receive`, source `ops/deploy/deploy-receive.sh`) and `restrict`: only `rsync` through `rrsync` (write-only, confined to the release directories of its own site) and the `activate` command. `rsync` and `rrsync` are installed. `authorized_keys` is root-owned.
- Docker is installed on the VPS; containers that publish ports bypass UFW, so the site is
  served by Caddy directly on the host instead.

## Site structure

Eight pages, each in Italian and English, sixteen URLs in all (specs.md D-046, D-047; D-012 for the scheme; the two child pages of Servizi are task 026, slugs provisional until R-011): Italian at the root, English under `/en/`, trailing slash.

| Page | it | en | Content |
|---|---|---|---|
| Home | `/` | `/en/` | hero, three service cards, short note about Massimo |
| Servizi | `/servizi/` | `/en/services/` | the three services, how I work, two anonymous cases, call to action |
| Formazione | `/formazione/` | `/en/training/` | four programmes, formats and packages, call to action, FAQ |
| Servizi: AI aziendale on-premise o cloud (child of Servizi, not a menu item) | `/servizi/ai-aziendale-on-premise-o-cloud/` | `/en/services/on-premise-or-cloud-ai/` | answer-first lead, two neutral definitions, the AI implementation block, case 1, link to Come lavoro, call to action |
| Servizi: sviluppo software su misura (child of Servizi, not a menu item) | `/servizi/sviluppo-software-su-misura/` | `/en/services/custom-software-development/` | answer-first lead, the software block, case 2, short background, link to Come lavoro, call to action |
| Chi sono | `/chi-sono/` | `/en/about/` | bio, skills, certifications, languages |
| Contatti | `/contatti/` | `/en/contact/` | public email, reply time, area, profiles (the form comes with task 021) |
| Privacy | `/privacy/` | `/en/privacy/` | privacy policy |

The top menu has four page links (Servizi, Formazione, Chi sono, Contatti), no JavaScript; on the two child pages of Servizi the item "Servizi" carries `aria-current="true"`. The page list lives in `site/src/content/pages.ts` (sitemap) and is written out again, independently, in the check scripts. Pages per programme or per service are a later step ([seo-geo.md](seo-geo.md)).

## Pipeline (built, task 020)

```
Developer PC ──git──▶ public GitHub repo (bergimax/massimobergi-io) ──Actions: scan + build + checks──▶ preview.massimobergi.io (basic auth, noindex)
                                                       └─ maintainer approves (environment `production`) ──▶ massimobergi.io
```

Details and rollback: [deployment.md](deployment.md). The repository is public (AD-009); it holds no private data (`ops/check-private-data.sh` runs in CI and before every commit).

## Target architecture (decided in specs.md, not built yet)

```
Browser ──HTTPS──▶ Caddy ─┬─ /            static files (Astro build)
                          ├─ /api/contact  ▶ FastAPI form service (127.0.0.1) ▶ SQLite + Gmail SMTP
                          └─ stats.massimobergi.io ▶ Umami + PostgreSQL (Docker, 127.0.0.1)
Uptime Kuma (Docker, 127.0.0.1, SSH tunnel only) watches all of the above
```

| Piece | Decision |
|---|---|
| Build | Astro, static output, `site/` → `site/dist/` (AD-001). **Built** |
| Source control | Git, **public** GitHub repo (AD-009, replaces the private repo of AD-002), tasks stay as files in `tasks/`. **Built** |
| Form | FastAPI + SQLite + systemd, 12-month retention, email via Gmail app password (AD-003, D-027, D-029). Follow-up 021 |
| Analytics | Umami in Docker bound to localhost, subdomain `stats.` (AD-004, D-019). Follow-up 025 |
| Deploy | GitHub Actions, `production` environment approval, restricted deploy keys (AD-005). **Built** |
| Preview | `preview.` subdomain, basic auth, noindex (AD-006). **Built** |
| Backups | Hostinger snapshots; site rebuilt from git; rollback = redeploy a previous commit (AD-007). Rollback proven on the preview |
| Monitoring | Uptime Kuma on the VPS, SSH tunnel access (AD-008). Follow-up 023 |

Still to come, when Release/Ops asks the maintainer: `A` record for `stats`, plus the Google and Bing verification `TXT` records (D-026, follow-up 024). No `MX`/SPF/DKIM (D-024).

Order of the remaining work (each an `ops` or site task): form service (021) → Umami (025) → Uptime Kuma (023) → Search Console and Bing (024); the first production publish is a separate approval.
