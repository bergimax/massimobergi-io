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
