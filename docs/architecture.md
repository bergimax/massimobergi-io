# Architecture

```
Browser ──HTTPS──▶ Caddy (Hostinger VPS, Debian 13) ──▶ static files in /var/www/massimobergi.io
DNS (Hostinger):   A  @   → VPS      CNAME  www → massimobergi.io
```

## Web server

Caddy serves the static site, obtains and renews the Let's Encrypt certificates
automatically and compresses responses. Configuration: `/etc/caddy/Caddyfile`.

- `massimobergi.io` serves `/var/www/massimobergi.io` (`file_server`, zstd/gzip).
- `www.massimobergi.io` redirects permanently to the apex domain.
- Response headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`.

## DNS

Managed at Hostinger: an `A` record for `@` pointing to the VPS and a `CNAME` for `www`.
No `AAAA`, `MX` or `TXT` records yet. Planned: SPF/DMARC records, search-console
verification, and `MX` records if a professional mailbox is activated.

## Server security

- SSH: key-only login for the `bergimax` user; root login and password login disabled.
- UFW firewall: only ports 22, 80 and 443 open.
- fail2ban on SSH (ban after 5 failures); unattended security updates enabled.
- Docker is installed on the VPS; containers that publish ports bypass UFW, so the site is
  served by Caddy directly on the host instead.

## Site structure

Three pages, each in Italian and English (specs.md D-011, D-012): Home (hero, services,
training preview, how I work, cases, about, contact), Formazione (four programmes, formats
and packages, call to action, FAQ) and Privacy. Italian at the root, English under `/en/`.
Pages per programme or per service are a later step ([seo-geo.md](seo-geo.md)).

## Target architecture (decided in specs.md, not built yet)

```
Developer PC ──git──▶ private GitHub repo ──Actions: build + checks──▶ preview.massimobergi.io (basic auth, noindex)
                                                       └─ maintainer approves (environment `production`) ──▶ massimobergi.io
Browser ──HTTPS──▶ Caddy ─┬─ /            static files (Astro build)
                          ├─ /api/contact  ▶ FastAPI form service (127.0.0.1) ▶ SQLite + Gmail SMTP
                          └─ stats.massimobergi.io ▶ Umami + PostgreSQL (Docker, 127.0.0.1)
Uptime Kuma (Docker, 127.0.0.1, SSH tunnel only) watches all of the above
```

| Piece | Decision |
|---|---|
| Build | Astro, static output, `site/` → `site/dist/` (AD-001) |
| Source control | Git, private GitHub repo, tasks stay as files in `tasks/` (AD-002) |
| Form | FastAPI + SQLite + systemd, 12-month retention, email via Gmail app password (AD-003, D-027, D-029) |
| Analytics | Umami in Docker bound to localhost, subdomain `stats.` (AD-004, D-019) |
| Deploy | GitHub Actions, `production` environment approval, restricted deploy key (AD-005) |
| Preview | `preview.` subdomain, basic auth, noindex (AD-006) |
| Backups | Hostinger snapshots; site rebuilt from git; rollback = redeploy a previous commit (AD-007) |
| Monitoring | Uptime Kuma on the VPS, SSH tunnel access (AD-008) |

New DNS records the maintainer will add when Release/Ops asks: `A` for `preview` and `stats`,
plus the Google and Bing verification `TXT` records (D-026). No `MX`/SPF/DKIM (D-024).

Order of build (each an `ops` or site task): site skeleton and Home → remaining pages →
GitHub repo and pipeline → preview subdomain → form service → Umami → Uptime Kuma →
Privacy policy and legal footer → Search Console.
