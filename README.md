# massimobergi.io

Website of **Massimo Bergi**, freelance *Consulente IT e AI* in Brescia: consulting,
development and training (computer basics, basic cybersecurity, AI basics and advanced AI)
for companies and schools.

## What it is

A fast, minimal, bilingual (Italian/English) static website whose goal is to make
companies and schools **get in touch**: services, training programmes, how I work, about,
contact form. Prices are not published; the site invites visitors to ask for a programme
and a quote.

## Status

- Domain, DNS and HTTPS are live; the VPS is hardened (see [docs/architecture.md](docs/architecture.md)).
- A placeholder page is online. The real site is built by the agent team from the facts
  sheet and waits for the maintainer's single publish approval.
- The deploy pipeline (GitHub Actions, protected preview, approval-gated production, rollback
  by redeploying a commit) is operational; the repository is public.

## Content source

All public content comes from a single **facts sheet** (identity, contacts, services,
training programmes, credentials, tone). Agents read it and never invent content; see
[docs/seo-geo.md](docs/seo-geo.md).

## How the project is built (agentic workflow)

Work is specified as written tasks with acceptance criteria and carried out by a small team
of AI agents with defined roles, supervised by one human maintainer who approves what goes
to production. See [docs/agent-team.md](docs/agent-team.md) and
[docs/process.md](docs/process.md).

The team includes an **SEO expert** and a **GEO expert** (generative engine optimisation,
so AI assistants quote the site accurately); their playbook is in
[docs/seo-geo.md](docs/seo-geo.md) and their agent definitions in `.claude/agents/`.

## Checks and publishing

Pre-publish checks: [docs/testing.md](docs/testing.md). Publishing, backups and rollback:
[docs/deployment.md](docs/deployment.md).

## Repository layout

```
AGENTS.md          rules and entry point for agents
CLAUDE.md          points to AGENTS.md
specs.md           the maintainer's decisions (Decided / Open)
site/              Astro project (src/, scripts/ checks); dist/ is the build output
docs/              process, roles, architecture, checks, deployment, SEO/GEO playbook
tasks/             one file per task, review tasks, the queue
ops/               private-data scan, deploy wrapper and post-deploy checks, Caddy preview block
.github/           CI and deploy workflows, Dependabot
.claude/agents/    agent definitions
```
