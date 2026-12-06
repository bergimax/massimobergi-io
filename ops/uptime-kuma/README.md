# Uptime Kuma (monitoring)

Compose stack installed to `/opt/uptime-kuma`. The port is published on `127.0.0.1:3001` only.
Image `louislam/uptime-kuma:2.5.13` (checked 2026-12-01). Update monthly through a PR that changes the
tag; back up first. Known limit (AD-008): it runs on the VPS it watches, so it cannot report the VPS
being down.

## Open it (SSH tunnel)

```bash
ssh -L 3001:127.0.0.1:3001 <SSH_USER>@<VPS_HOST>
# then, in a browser on your computer: http://127.0.0.1:3001
```

The first visit asks you to create the admin user (the maintainer does it; nothing is stored in git).

## Monitors to create (public HTTPS URLs, so no container-to-host networking)

| Monitor | Type | Target |
|---|---|---|
| Home | HTTP | `https://massimobergi.io/` |
| Formazione | HTTP | `https://massimobergi.io/formazione/` |
| Form health | HTTP, expects 200 | `https://massimobergi.io/api/contact/health` |
| Umami | HTTP | `https://stats.massimobergi.io/api/heartbeat` (or the heartbeat endpoint of the pinned version) |
| TLS certificate | HTTP with certificate expiry notification | both hostnames, alert at 14 days |
| Retention timer | Push (heartbeat), optional | add a `curl` of the push URL to `form-api-retention.service` only if wanted; not done by default (Q5) |

## Notifications

Email through Gmail SMTP, configured **in the Kuma interface** (Settings > Notifications): the SMTP
password is typed there and is never in a file of the repository or in the compose file.

### Settings chosen for Q6 (decided by the Planner on the maintainer's delegation, 2026-12-06)

| Setting | Value | Why |
|---|---|---|
| Recipient | the maintainer's own Gmail address, the one that already receives the contact form (typed in the interface, never in git) | one inbox to watch; no new account |
| Events | down and back up (Kuma default) | one mail when it breaks, one when it recovers |
| Hours | always, no quiet hours | email does not wake anyone; a night outage is better known in the morning than not at all |
| Check interval | 300 s (5 minutes), retries 2, retry interval 60 s | an alert after about 7 minutes, so a single failed request does not send a mail |
| Repeat alert while down | off | one mail per outage, no flood |
| Certificate expiry | alert at 14 days (as in the table) | Caddy renews on its own, so the alert only fires if renewal is broken |
| Default notification | on for every monitor, "apply to all existing monitors" | the three monitors and the certificate check are covered |

After saving, press "Test" in the notification dialog and confirm the mail arrives. Remember the known limit: Kuma cannot report the VPS being down.
