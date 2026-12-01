# Runbook: server services (contact form, Umami, Uptime Kuma)

Task 030. **Agents have no SSH or sudo access to the VPS.** The maintainer runs every command
below on the VPS and sends back the output (names and status only, never secrets). Placeholders:
`<VPS_HOST>`, `<SSH_USER>`, `<REPO_DIR>` (the checkout of this repository on the VPS).

## 1. What this installs

| Service | Where | Port (127.0.0.1 only) | Public through |
|---|---|---|---|
| Contact form (`form-api`, FastAPI + SQLite) | `/opt/form-api`, data `/var/lib/form-api`, env `/etc/form-api/env` | 8001 | Caddy, `massimobergi.io/api/contact` |
| Umami + PostgreSQL (Docker) | `/opt/umami` | 3000 | Caddy, `stats.massimobergi.io` |
| Uptime Kuma (Docker) | `/opt/uptime-kuma` | 3001 | nobody: SSH tunnel only |

The live site does **not** change when the pull request is deployed: the flags
`contactFormLive` and `analyticsLive` in `site/src/content/features.ts` stay `false` until section 9.

## 2. Prerequisites

- A **Hostinger snapshot** taken just before the first `--apply`, and one test restore (AD-007).
- Debian 13 with Caddy, Docker with the Compose plugin, `python3-venv`, `openssl`, `git`, UFW already
  active (default deny incoming, only 22, 80, 443 open). **The script never changes UFW**; any firewall change is your separate decision.
- A checkout of this repository on the VPS at the commit you reviewed:
  `git clone <repo URL> <REPO_DIR>` (or `git pull` in it).
- Outbound TCP 587 to `smtp.gmail.com` (the dry run tests it).

## 3. What you provide (never in the repository, in chat or in a report)

| Item | Where | Notes |
|---|---|---|
| Gmail app password (needs 2-step verification) | you create it in your Google account and type it into `/etc/form-api/env` with an editor | D-029. `SMTP_USER`, `MAIL_FROM` and `MAIL_TO` are your Gmail address, typed in the same file. The app password is for this purpose only and can be revoked at any time (Google account > Security > App passwords) |
| DNS `A` record `stats` -> the VPS address | Hostinger hPanel | no `AAAA`, `MX`, SPF or DMARC (D-024). Check: `dig +short A stats.massimobergi.io` must print the VPS address. Needed before the Umami and Caddy `stats` step |
| Umami admin password and website ID | the Umami interface | change the default account on the first login |
| Uptime Kuma first user and notification | the Kuma interface through the SSH tunnel | the SMTP password is typed in the interface only |
| `sudo` run of the script, output returned | you | |

## 4. The three modes

```bash
cd <REPO_DIR>
sudo bash ops/install/install-server-services.sh --dry-run      # default: prints the plan, changes nothing
sudo bash ops/install/install-server-services.sh --apply        # idempotent; --only form|umami|kuma|caddy
sudo bash ops/install/install-server-services.sh --verify       # read-only checks
sudo bash ops/install/install-server-services.sh --rollback     # see section 10
```

### Reading `--dry-run`

Lines start with `ok:`, `WARN:` or `FAIL:`. Any `FAIL:` makes the exit code non-zero and `--apply` refuses to run.
Preconditions checked: root, Debian 13, repository files present (and clean, warning only), Python venv, Docker and Compose,
Caddy installed and `caddy validate` passing on the current Caddyfile, UFW active with default deny and only 22/80/443,
ports 8001, 3000, 3001 free (or already ours from an earlier run), the `stats` A record (warning until you add it), outbound
587, free disk space (2 GB), the user and directories. It then lists, **by name**, the secrets still missing, and what each
step would do (`[would do]` / `[already done]`).

### What `--apply` does (in this order, each step logged `done`, `already done` or `skipped`)

1. A safety copy of any file it is about to change (Caddyfile, unit files) into `/var/backups/massimobergi-services/<timestamp>/` with a `MANIFEST` (sha256). Nothing is copied when nothing changes.
2. System user `form-api` (no shell, no home) and the directories (`/var/lib/form-api` 0700, `/etc/form-api` 0750).
3. Code into `/opt/form-api`, a venv, the pinned requirements.
4. The systemd unit, retention service and timer; `daemon-reload`.
5. `/etc/form-api/env` and `/opt/umami/.env` from the templates **only if missing**, never overwritten. `RATE_SALT`, `APP_SECRET`, `POSTGRES_PASSWORD` are generated on the server and never shown. **It stops (exit 10) while `CHANGE_ME` remains**: edit the file (section 6), then run again.
6. Starts `form-api` and the timer only when the env file is complete.
7. Copies the compose files, `docker compose config -q`, `up -d`, then checks with `ss` that each published port listens on `127.0.0.1` only and that nothing listens on 5432.
8. Caddy: inserts the blocks between `# BEGIN massimobergi-services` and `# END massimobergi-services` (and one `import contact_api` line between `...-import` markers inside the `massimobergi.io` block), runs `caddy validate`, and **only if it passes** `systemctl reload caddy`. If validation fails the previous Caddyfile is restored automatically and Caddy is not reloaded. The form block is added once `/opt/form-api/app` exists, the `stats` block once `/opt/umami/docker-compose.yml` exists.
9. Health checks, a summary, and the manual follow-ups.

If your Caddyfile has no line `massimobergi.io {` the script refuses to edit it: paste `ops/caddy/contact-api.snippet.caddy`, the `import contact_api` line and `ops/caddy/stats.caddy` by hand, then `sudo caddy validate --config /etc/caddy/Caddyfile` and `sudo systemctl reload caddy`.

## 5. Staged install (recommended order)

```bash
sudo bash ops/install/install-server-services.sh --apply --only form     # stops at exit 10 until the env file is filled
# fill /etc/form-api/env (section 6), then:
sudo bash ops/install/install-server-services.sh --apply --only form
sudo bash ops/install/install-server-services.sh --apply --only caddy    # adds /api/contact
sudo bash ops/install/install-server-services.sh --verify
# after the DNS A record for stats resolves:
sudo bash ops/install/install-server-services.sh --apply --only umami
sudo bash ops/install/install-server-services.sh --apply --only caddy    # adds the stats block
sudo bash ops/install/install-server-services.sh --apply --only kuma
sudo bash ops/install/install-server-services.sh --verify --dist <BUILT_DIST_DIR>   # optional dist: also runs ops/deploy/post-deploy-checks.sh
```

Expected output of a good `--verify`: every line `ok:`, ending with `problems: 0`.

## 6. Filling the secrets

```bash
sudoedit /etc/form-api/env
```

Replace every `CHANGE_ME` (`SMTP_USER`, `SMTP_PASSWORD`, `MAIL_TO`, `MAIL_FROM`). Do not paste the file or the password anywhere.
After saving: `sudo bash ops/install/install-server-services.sh --apply --only form` (first start), or
`sudo systemctl restart form-api` if the service already runs. File mode must stay `0640 root:form-api`.

## 7. First real test (the script never sends one)

After section 5: open the Contatti page is still the old page (flags false), so test the API directly from your computer
with one real request, filled with your own test text, then confirm the email arrives in the Gmail inbox with the right
`Reply-To`. If it does not arrive: section 12.

```bash
curl -sS -X POST https://massimobergi.io/api/contact -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"<YOUR_TEST_EMAIL>","request_type":"other","message":"Test message","consent":true}'
```

Expected answer: `{"status":"ok"}`. Then delete this test row (section 11).

## 8. Umami and Uptime Kuma first steps

- Umami: open `https://stats.massimobergi.io/`, log in with the default account and **change the password immediately**, add the website `massimobergi.io`, copy the website ID (a UUID, not secret).
- Kuma: `ssh -L 3001:127.0.0.1:3001 <SSH_USER>@<VPS_HOST>`, then `http://127.0.0.1:3001`; create the first user, the monitors and the Gmail notification as listed in `ops/uptime-kuma/README.md`. Known limit (AD-008): Kuma runs on the VPS it watches and cannot report the VPS being down.

## 9. Go-live: flipping the site flags (second pull request)

Only after `--verify` is clean, the test email arrived, the Umami website exists and the Privacy edits (Q4 and the proposal list in the task report) are approved. A small PR `task/030b-go-live` sets, in `site/src/content/features.ts`, `contactFormLive: true`, `analyticsLive: true` and `websiteId: '<UUID>'`, applies the approved Privacy values, and goes through the usual checks and the production approval. That deploy is the first moment the form and the statistics become public.

## 10. Rollback

```bash
sudo bash ops/install/install-server-services.sh --rollback
```

Removes the marked Caddy blocks (validated, then reloaded; if validation fails the safety copy is restored and Caddy is not reloaded), stops and disables `form-api` and the timer, runs `docker compose down` (without `-v`) for Umami and Kuma, removes the unit files. **All data is kept**: the SQLite file, the Docker volumes, the env files. The site keeps working: with the flags still `false`, visitors use the public email; if the flags were already `true`, revert them with a PR first. `--rollback --purge-data` additionally deletes the data and asks you to type `DELETE-ALL-DATA`. Never run `docker compose down -v` by hand unless you mean to delete the data.

## 11. Data on request and retention

- Daily at night `form-api-retention.timer` deletes requests whose last contact is older than 12 months (D-027).
- Keep a thread alive: `sudo -u form-api env DB_PATH=/var/lib/form-api/form.sqlite3 /opt/form-api/venv/bin/python -m app.retention touch <id>` (run from `/opt/form-api`).
- Delete on request: the same command with `delete <id>` or `delete --email <address>`. **Also delete the mailbox copies and your replies in Gmail by hand at the same time**: deleting from the database is not enough for the policy.
- Log retention: the form service logs only a request id, status and rate-limit decision (journald, `journalctl -u form-api`). Caddy writes no access log unless a `log` directive is added. Report the real journald retention (`journalctl --disk-usage`, `/etc/systemd/journald.conf`) for the Privacy page (gate G4).

## 12. When something fails

- **Caddy validation fails**: nothing was reloaded and the previous file was restored. Read `caddy validate --config /etc/caddy/Caddyfile`, fix, rerun `--apply --only caddy`.
- **Mail does not arrive**: `journalctl -u form-api -n 50` (the log never contains personal data; a `mail delivery failed (<ErrorName>)` line says Gmail refused or was unreachable). The request is saved in the database (flag `failed`) and the visitor was shown the public email. Check the app password (revoked? 2-step verification on?), port 587, `MAIL_FROM`. To rotate: revoke the app password in Google, create a new one, `sudoedit /etc/form-api/env`, `sudo systemctl restart form-api`.
- **A port shows a listener on `0.0.0.0`**: stop, do not publish; `--verify` fails on it. Check that nobody edited the `ports:` lines.

## 13. Backups and updates

- Hostinger snapshots cover the SQLite file and the Docker volumes (AD-007).
- Before any upgrade, back up the database into a private directory and remove copies older than 30 days (the Privacy page promises 12 months):

```bash
sudo install -d -m 0700 -o form-api -g form-api /var/lib/form-api/backups
sudo -u form-api sqlite3 /var/lib/form-api/form.sqlite3 ".backup '/var/lib/form-api/backups/form-$(date +%Y%m%d).sqlite3'"
sudo find /var/lib/form-api/backups -name 'form-*.sqlite3' -mtime +30 -delete
```

- Umami and Kuma: monthly, through a PR that changes the pinned image tag in `ops/umami/docker-compose.yml` or `ops/uptime-kuma/docker-compose.yml`; take a snapshot, then `git pull`, `sudo bash ops/install/install-server-services.sh --apply --only umami` (the compose file changed, so it runs `up -d`, which pulls the pinned tag). Roll back by restoring the previous tag the same way.
- form-api code: `git pull` and `--apply --only form`, then `sudo systemctl restart form-api`.
- The safety copies in `/var/backups/massimobergi-services/` can be deleted when you are satisfied.

## 14. Report to send back

Names and status only, no values:

```
dry-run: exit code, list of WARN/FAIL lines
apply per stage: done / stopped (exit 10) / failed, step names
verify: "problems: N"
caddy reloaded: yes/no     safety copy created: yes/no
test email arrived with Reply-To correct: yes/no
Umami: version, how IP/country are stored, Do-Not-Track honoured: yes/no   (Privacy G2)
journald retention, Caddy access log present: yes/no                      (Privacy G4)
Hostinger snapshot cycle and test restore done: yes/no                    (Privacy G5)
```
