# Deployment

| Environment | URL | Trigger | Gate |
|---|---|---|---|
| preview | https://preview.massimobergi.io (basic auth, `noindex`) | push to `main` or `task/**`, after CI is green | none (private, never linked) |
| production | https://massimobergi.io | push to `main`, or manual `workflow_dispatch` | **maintainer approval** of the `production` environment in GitHub |

Deploys are done by GitHub Actions (specs.md AD-005, AD-006; workflows in `.github/workflows/`). The repository is public (AD-009). Hosting: see [architecture.md](architecture.md).

## How the pipeline works

1. **CI** (`ci.yml`, also on pull requests): private-data scan (`bash ops/check-private-data.sh --tracked`), `npm ci`, build **without** the footer number, `npm run check:all`, the content greps and `xmllint` of [testing.md](testing.md), `html-validate` and `linkinator`. Both deploy jobs are skipped unless the repository variable `DEPLOY_ENABLED` is `true`.
2. **Preview**: the CI build is uploaded with `rsync` to a new release directory `releases/<commit SHA>/` under `/var/www/preview` and activated by switching the symlink `current`. `robots.txt` is removed from the payload (Caddy answers it, disallow-all). Unauthenticated checks follow (401, `X-Robots-Tag`, robots body).
3. **Production**: runs only from `main`, after CI and (on a push) a green preview. The job waits for the maintainer's approval in the `production` environment. It rebuilds with the footer number (a secret, checked and never printed), re-runs `check:all`, uploads to `/var/www/massimobergi.io/releases/<SHA>/`, activates it, then runs `ops/deploy/post-deploy-checks.sh --production` on the live site. If a check fails, the previous release is switched back.
4. **Server side**: a `deploy` user with no shell access and no sudo. Each environment has its own SSH key whose `authorized_keys` entry forces `/usr/local/sbin/deploy-receive <production|preview>` (source: `ops/deploy/deploy-receive.sh`) with `restrict`. The wrapper allows only `rsync --server` (through `rrsync`, write-only, confined to `<base>/releases`) and `activate <40-hex SHA | initial>`; it keeps the newest five releases plus the current and previous ones. Caddy serves `<base>/current`. `rsync` and `rrsync` are installed on the VPS.

Secrets and variables live in the GitHub environments `preview` and `production` (SSH key, host key, host, user, base URL, footer number). They are never in the repository, in logs or in reports.

## Publish (production)

1. The change is merged to `main` by pull request (maintainer reads the PR; workflow and `ops/` changes are read in full) and the preview was checked.
2. The maintainer approves the `production` environment in the GitHub run. That click is the publish approval; agents never click it.
3. Check the run: post-deploy checks green, then `curl -sI https://massimobergi.io/` returns 200, `www` redirects to the apex, pages render in both languages.

A **dry run** (Actions, `deploy`, "Run workflow" on `main`, a full commit SHA, `dry_run` = true) lists the files `rsync` would send and activates nothing. It still needs the environment approval.

## Rollback

Rollback = redeploy a previous commit (AD-007): run the `deploy` workflow manually on `main` with `ref` = the full SHA of a good commit on `main` and `dry_run` = false, then approve the environment. The release directory of that commit is rebuilt and activated (`current` points to it again). On the VPS the symlink can also be inspected with `readlink`; do not edit it by hand unless the pipeline is down. Rollback was proven on the preview (task 020, C-H).

## Emergency manual route

Only if the pipeline is unavailable and the maintainer asks for it. Build and check as in [testing.md](testing.md), then as the maintainer (not the `deploy` user) upload the build into a new directory under `/var/www/massimobergi.io/releases/` and switch the `current` symlink. Take a Hostinger snapshot or a tarball of the web root first. Preview locally with `npm run dev` or `npm run build && npm run preview` in `site/`.

## Server services (form, Umami, Uptime Kuma)

The contact form service, Umami and Uptime Kuma are **not** deployed by the pipeline: the maintainer installs them on the VPS with `ops/install/install-server-services.sh` (modes `--dry-run`, `--apply`, `--verify`, `--rollback`), following [ops/install/RUNBOOK-server-services.md](../ops/install/RUNBOOK-server-services.md). Agents have no access to the VPS. Take a Hostinger snapshot first. Updates: form code with `git pull` and `--apply --only form` plus `systemctl restart form-api`; Umami and Kuma through a monthly pull request that changes the pinned image tag, then `--apply --only umami|kuma`. Rollback: `--rollback` (keeps all data; `--purge-data` deletes it only after a typed confirmation). The form database and the Umami database are **not in git**; they are covered by the Hostinger snapshot (AD-007), and a local `sqlite3 .backup` before upgrades is deleted after 30 days. The site itself deploys as before; its form and Umami script appear only when the go-live pull request flips `contactFormLive` and `analyticsLive` in `site/src/content/features.ts` (both `false` until then, so deploying the first pull request does not change the live site).

## Rules

Only the maintainer approves a publish. Agents do not change DNS, firewall, SSH, secrets, GitHub settings or the deploy user; those changes are made by the maintainer or by an agent explicitly asked to, one at a time. Workflows and `ops/` change only through a pull request the maintainer reads.
