# R-012 Review: server services (task 030), decisions
Type: review
Status: partly answered (maintainer, chat 2026-12-01: "procedi con le impostazioni consigliate")
Task: tasks/030-server-services.md (branch `task/030-server-services`)

## Answers (the Planner's recommendations, provisional per D-040)
- A1 Flags: committed constants in `site/src/content/features.ts`, both `false`; flipped by the go-live PR after the verified install.
- A2 Copy: provisional; approved in the review session before go-live.
- A3 Spam parameters: 5/hour, 20/day per IP, 16 KB, message up to 5000 characters.
- A4 Privacy edits: the implementer proposes; still needs the maintainer's approval (go-live PR cannot merge without it). **Pending.**
- A5 Ports and paths: 8001, 3000, 3001; `/opt/form-api`, `/etc/form-api`, `/var/lib/form-api`, `/opt/umami`, `/opt/uptime-kuma`.
- A6 `.github/workflows/ci.yml` may get a form-api test and compose/shellcheck job in this PR (read in full by the maintainer).
- A7 Caddy edited by the script (markers, validate, automatic restore).
- A8 JS-only form with a `<noscript>` email fallback.
- A9 Image versions chosen at implementation time; maintainer confirms at the PR read.
- Q1 Privacy already live: accepted until go-live; gap recorded.
- Q5 Retention timer: silent, no email.

## Still open (maintainer)
- Q2 Gmail app password: confirm it is created only for this purpose and can be revoked.
- Q3 Hostinger backup/snapshot included and tested (needed before the go-live approval).
- Q4 Umami statistics retention (recommendation: state what Umami stores, keep it, unless a limit is wanted).
- Q6 Uptime Kuma recipient and hours (set in its interface).
- Gates (blocked for agents): DNS `A` for `stats`, secrets, running the install script with `sudo`, merge and the two production approvals.
