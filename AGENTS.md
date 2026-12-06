# AGENTS.md — massimobergi.io

Website of Massimo Bergi, freelance **Consulente IT e AI** in Brescia (consulting,
development and training for companies and schools). Bilingual (Italian/English), static,
served from a Hostinger VPS.

## Stack

- Astro (static output only) in `site/`; built to `site/dist/`, which is what gets deployed. No client-side framework; JavaScript only where a task needs it.
- Caddy web server on a Debian 13 VPS, automatic HTTPS (Let's Encrypt).
- Domain `massimobergi.io`, DNS managed at Hostinger.

## Commands

| Task | Command |
|---|---|
| Check status, redirects and headers of the live site | `curl -sI https://massimobergi.io/` |
| Validate the sitemap | `xmllint --noout sitemap.xml` |
| Validate the Caddy configuration (on the VPS) | `sudo caddy validate --config /etc/caddy/Caddyfile` |
| Build the site / preview with live reload (run in `site/`) | `npm run build` / `npm run dev` |
| Scan tracked files for private data (before every commit) | `bash ops/check-private-data.sh --tracked` |
| Run the pre-publish checks (in `site/`, after the build) | `npm run check:all`; see [docs/testing.md](docs/testing.md) |
| Publish to production (after approval) | GitHub Actions `deploy` workflow, `production` environment approval; see [docs/deployment.md](docs/deployment.md) |

## Repository map

| Path | What it is |
|---|---|
| `.github/` | Workflows `ci.yml` and `deploy.yml`, Dependabot (change only through a PR the maintainer reads) |
| `ops/` | Private-data scan, `deploy/` (server wrapper and post-deploy checks), `caddy/` (preview block, placeholders only) |
| `docs/` | Process, roles, architecture, checks, deployment, SEO/GEO playbook |
| `.claude/agents/` | Agent definitions: orchestrator, planner, implementer, tester, seo-expert, geo-expert, seo-tester, geo-tester, reviewer, release-ops |
| `tasks/` | One file per task (`NNN-slug.md`): goal, criteria, reports, approvals |
| `site/` | Astro project: `src/` (pages, layouts, content), `scripts/` (checks), `dist/` = build output to deploy |
| `build/` | Private, generated: `facts.md` (public facts extract). Never commit |
| `Profile.pdf`, `Basic_LinkedInDataExport*` | LinkedIn exports: **personal data, never commit or publish them** |
| live placeholder | `/var/www/massimobergi.io/current` on the VPS points to a placeholder release until the first real publish (R-FINAL) |

## Hard rules for agents

1. **Never commit or publish private data**: tax identifiers, PEC, phone, street address,
   the LinkedIn export, credentials. Stage files explicitly, never everything at once.
2. Never put secrets or personal data in logs, reports or comments.
3. Every change passes the checks in [docs/testing.md](docs/testing.md) before review.
4. Work from a written task with acceptance criteria; meet them before calling it done.
5. Production publishing is manual and needs the maintainer's approval.
6. Ask before destructive or outward-facing actions (deleting files on the VPS, DNS,
   firewall, SSH, publishing).
7. **Public content comes only from the facts sheet** (see [docs/seo-geo.md](docs/seo-geo.md)):
   use values marked *Confermato* with `Pubblico = sì`; never publish *Ipotesi*, *DA
   COMPILARE*, prices, tax or private data; never use the title "Ingegnere"/"Ing.";
   Italian copy uses the informal "tu". Never copy the sheet's tax/contact identifiers
   into this repository.
8. SEO/GEO work must not invent claims, hide text, cloak or write text aimed at AI
   crawlers. Public copy changes need the maintainer's approval.
9. **[specs.md](specs.md) holds the maintainer's structural decisions.** Follow every
   *Decided* row; never implement an *Open* one; if a task conflicts with a decision, stop
   and ask. Only the orchestrator or the maintainer edits it, from decisions given in the chat.

## Modular docs (read what the task needs)

| Doc | Read it when |
|---|---|
| [specs.md](specs.md) | **always**: structure and behaviour decisions of the site (Decided vs Open) |
| [docs/process.md](docs/process.md) | starting any task: workflow from task to publication |
| [docs/agent-team.md](docs/agent-team.md) | deciding which agent role does what |
| [docs/architecture.md](docs/architecture.md) | touching hosting, web server, DNS or site structure |
| [docs/testing.md](docs/testing.md) | checking a change before review |
| [docs/deployment.md](docs/deployment.md) | publishing, backups, rollback |
| [docs/seo-geo.md](docs/seo-geo.md) | touching site copy, metadata, schema, robots/sitemap/`llms.txt`; working as SEO or GEO expert |
