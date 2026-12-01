# Umami (statistics)

Compose stack: Umami (PostgreSQL build) plus PostgreSQL. Installed to `/opt/umami` by
`ops/install/install-server-services.sh` (see `ops/install/RUNBOOK-server-services.md`).

- Only Umami publishes a port, and only on `127.0.0.1:3000`; Caddy serves it as `stats.massimobergi.io`.
  PostgreSQL publishes nothing. Do not edit the `ports:` line.
- Secrets: `/opt/umami/.env` (names in `env.example`). `DATABASE_URL` is assembled in the compose file.
- Images pinned to tags (checked 2026-12-01): `ghcr.io/umami-software/umami:postgresql-v2.20.2`,
  `postgres:17.12-alpine`. Digest pinning is a follow-up once the maintainer approves the versions.
  Update monthly through a PR that changes the tag; back up first (runbook).
- Telemetry is off (`DISABLE_TELEMETRY=1`).

## First login (the maintainer, immediately after the first start)

1. Open `https://stats.massimobergi.io/` (after DNS and Caddy). The default account is `admin`
   with the default Umami password: **change the password at once** (Settings > Profile).
2. Add the website `massimobergi.io`, copy its **website ID** (a UUID, not secret): it goes into
   `site/src/content/features.ts` in the go-live PR.
3. Report for the Privacy page (gate G2), names only: how the installed version treats IP addresses
   and country, whether Do-Not-Track is honoured (the site sends `data-do-not-track="true"`), and the
   retention of statistics (decision Q4).
