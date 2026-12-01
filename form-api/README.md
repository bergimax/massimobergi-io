# form-api

Contact form service of massimobergi.io (AD-003, D-017, D-027, D-029): FastAPI, SQLite, Gmail SMTP.
It listens on `127.0.0.1:8001` only; Caddy proxies `/api/contact` to it. Routes:
`POST /api/contact` and `GET /api/contact/health`. Nothing else (no `/docs`, no OpenAPI).

## Settings (environment file `/etc/form-api/env`, names only here)

`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_TO`, `MAIL_FROM`, `RATE_SALT`, `DB_PATH`.
The service refuses to start if one is missing or still `CHANGE_ME`. Optional, local tests only:
`SMTP_STARTTLS=0` (accepted only with a `127.0.0.1`/`localhost` host, to talk to a test sink).
Template: `ops/form-api/env.example`.

## Behaviour in short

- Fields: `name`, `email`, `organisation` (optional), `phone` (optional), `request_type`
  (`ai`, `it-support`, `development`, `training`, `other`), `message`, `consent` (must be `true`),
  `website` (honeypot, must stay empty). Unknown fields are rejected. Body cap 16 KB.
- Answers: `200 {"status":"ok"}`; `422` invalid (lists field names); `413` too large; `429` with
  `Retry-After`; `502 {"code":"mail_failed"}` when Gmail fails (the request is kept, flagged `failed`).
  A filled honeypot gets the same `200` and nothing is stored or sent.
- The request is saved before the mail attempt. Mail: STARTTLS on 587, `Reply-To` = the visitor's
  validated address, the only text in the subject is the request id and a fixed type label.

## Rate limit counter (for the Privacy page, gate G4)

Provisional limits: 5 requests per hour and 20 per day per IP. The counter lives in the **same SQLite
file** (table `rate_hits`), holds only a salted SHA-256 hash of the address (salt = `RATE_SALT`) and a
timestamp, and rows older than 24 hours are deleted at every request and by the daily retention job.
The address itself is never stored. The IP is read from `X-Forwarded-For` (last entry, as set by Caddy)
only when the connection comes from `127.0.0.1`/`::1`; otherwise the socket address is used.

## Logs

One line per request: request id, path, status, rate-limit decision (`ok`/`limited`). Never the message,
name, email, phone or organisation. Run Uvicorn with `--no-access-log`. Logs go to journald.

## Storage and retention

SQLite file at `DB_PATH` (directory 0700, file 0600, owned by the `form-api` user): one row per
request with the consent timestamp (`consent_at`) and `last_contact_at`.

```bash
python -m app.retention                       # delete rows whose last contact is older than 12 months, then VACUUM (daily timer)
python -m app.retention touch <id>            # the thread is still active: last contact = now
python -m app.retention delete <id>           # delete one request (deletion request)
python -m app.retention delete --email <addr> # delete every request of an address
```

Replies live in Gmail: delete the mailbox copies by hand at the same time (see the runbook).

## Tests (no network, SMTP replaced by a fake)

```bash
cd form-api
python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest -q
.venv/bin/ruff check .
```

Manual end-to-end with a local sink (never Gmail): start `python tests/smtp_sink.py 2525 /tmp/sink.log`,
then Uvicorn with `SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_STARTTLS=0` and a throwaway `DB_PATH`.
