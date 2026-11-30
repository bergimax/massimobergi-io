# Deployment

| Environment | URL | Trigger | Gate |
|---|---|---|---|
| production | https://massimobergi.io | manual publish (below) | **maintainer approval** |

Target pipeline (specs.md AD-005, AD-006): GitHub Actions builds and checks, deploys every reviewed branch to the protected preview, and publishes to production after the maintainer approves the `production` environment. Until that exists, the manual steps below apply.

There is a single environment today: the Hostinger VPS described in
[architecture.md](architecture.md). Preview locally before publishing with `npm run dev` (live reload) or `npm run build && npm run preview`, in `site/`.

## Publish

1. Build (`cd site && npm run build`), run the checks in [testing.md](testing.md) on `site/dist/`, and get the maintainer's approval.
2. Back up the live site on the VPS:
   ```bash
   ssh bergimax@massimobergi.io 'mkdir -p ~/backups && tar czf ~/backups/site-$(date +%F-%H%M).tgz -C /var/www massimobergi.io'
   ```
3. Copy the build output (`site/dist/` is the single source; `--delete` removes files that are
   no longer in it, so check the dry run first):
   ```bash
   rsync -avn --delete site/dist/ bergimax@massimobergi.io:/var/www/massimobergi.io/   # dry run
   rsync -av  --delete site/dist/ bergimax@massimobergi.io:/var/www/massimobergi.io/
   ```
4. If `/etc/caddy/Caddyfile` changed: validate and reload on the VPS:
   ```bash
   sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy
   ```
5. Smoke-check: `curl -sI https://massimobergi.io/` returns 200, `www` redirects to the apex,
   and the pages render in both languages.

## Rollback

Restore the latest backup on the VPS:

```bash
ssh bergimax@massimobergi.io 'ls -t ~/backups | head -3'
ssh bergimax@massimobergi.io 'tar xzf ~/backups/<file>.tgz -C /var/www'
```

## Rules

Only the maintainer approves a publish. Agents do not change DNS, firewall, SSH or secrets;
those changes are made by the maintainer or by an agent explicitly asked to, one at a time.
