# Agent team

The project is built and operated by a small team of specialised agents (Claude Code
sessions/sub-agents) supervised by one human maintainer, who owns priorities, approves
public copy and approves every publish to production.

| Role | Responsibility | Inputs | Outputs | Must not |
|---|---|---|---|---|
| **Maintainer (human)** | Sets priorities, accepts tasks, approves copy and publishing | Ideas, user feedback | Tasks, approvals | — |
| **Orchestrator** | Single point of contact: extracts the public facts, runs the pipeline below by delegating to the other agents, stops at every maintainer gate | Maintainer requests, facts sheet, agent reports | `build/facts.md`, task status, summaries for the maintainer | Write site files, record an approval the maintainer did not give, publish |
| **Planner** | Turns a request into a task with acceptance criteria; checks it against the facts sheet | Request, facts sheet | Task (labels, criteria) | Write site code |
| **Implementer** | Implements one task: pages, styles, translations, form | Task, `AGENTS.md`, docs | Change set with a report | Publish, touch unrelated files, invent content |
| **Tester** | Runs the checks in [testing.md](testing.md), hunts edge cases (links, languages, mobile) | Task, change set | Check results, defect tasks | Weaken a check to make it pass |
| **SEO expert** | Search visibility of the public site: titles/meta, headings, hreflang IT/EN, sitemap, robots, internal links, performance, local search (Brescia). Playbook: [seo-geo.md](seo-geo.md) | Change set or site files, the facts sheet | Review findings, fixes to metadata/markup/technical files, tasks for content gaps (label `seo`) | Invent facts or claims, keyword-stuff, publish Ipotesi/private data, publish |
| **GEO expert** | Make the site and the entity quotable and accurate for AI assistants: answer-first copy, FAQ, JSON-LD, `llms.txt`, AI-crawler rules, consistency with LinkedIn/GitHub, monthly citation check. Playbook: [seo-geo.md](seo-geo.md) | Change set or site files, the facts sheet, `docs/geo-log.md` | Review findings, JSON-LD/`llms.txt`/FAQ changes, `docs/geo-log.md` entries, tasks (label `geo`) | Hide or cloak content, write text aimed at AI, invent facts, promise citations, publish |
| **SEO tester** | Observes the **live** site as a search engine does (crawl view, result preview, structured data, target queries, speed, links) and proposes changes to be more visible. Read-only; after each publish and monthly | Live URL, the facts sheet | Report and proposals (label `seo`), filed by the orchestrator | Edit any file, invent facts, suggest keyword stuffing, cloaking or fake links, publish |
| **GEO tester** | Observes the **live** site as AI crawlers and answer engines meet it (crawler access, text without JavaScript, `llms.txt`, JSON-LD, entity consistency, prompt tests) and proposes changes to be quoted more accurately. Read-only; after each publish and monthly | Live URL, the facts sheet, `docs/geo-log.md` | Report, prompt table for `docs/geo-log.md`, proposals (label `geo`) | Edit any file, write text aimed at AI, invent facts, promise citations, publish |
| **Reviewer** | Reviews the change against acceptance criteria, hard rules and private-data leaks | Change set, reports | Review comments, approve/request changes | Approve with failing checks |
| **Release/Ops** | Maintains the VPS, Caddy, DNS records, backups and the publish procedure | Tasks labelled `ops` | Server/config changes, backups | Publish or change DNS/firewall/SSH without the maintainer's approval |

## Handoffs

```
Planner ──task──▶ Implementer ──change──▶ Tester ──checks──▶ SEO expert ──▶ GEO expert ──▶ Reviewer ──approve──▶ Maintainer ──approval──▶ publish
```

- **Running the team.** Start the orchestrator as the main agent from the project folder:
  `claude --agent orchestrator`, then describe what you want. It is the only agent allowed
  to spawn the others; the individual agents live in `.claude/agents/`. Each run uses at
  most two fix rounds before asking the maintainer, and publishing happens only after the
  maintainer's approval in the chat.
- Subagents do not see the conversation and cannot read the facts sheet: the orchestrator
  gives each one the task file and `build/facts.md`.
- Handoffs are written (task, report, review comments, labels) so the trail is auditable.
  Labels: `feature`, `bug`, `ops`, `docs`, `seo`, `geo`.
- The SEO and GEO experts review every change that touches visible copy, templates,
  metadata, structured data, URLs, `robots.txt`, `sitemap.xml` or `llms.txt`; changes that
  touch none of these skip them. SEO runs first, GEO second (GEO builds on the final
  markup). Both also run a periodic audit on the live site (at least monthly).
- The SEO and GEO **testers** are not part of the pre-publish chain: they run on the live site after every production publish and monthly, read-only, and their proposals become new tasks that go through the full pipeline.
- Public copy, prices and claims come only from the facts sheet; copy changes proposed by
  any agent need the maintainer's approval before publishing.
- An agent that is blocked writes the blocker in the task and stops; it does not guess at
  product decisions (the maintainer decides). The orchestrator then skips that task, opens a
  `review` task and continues with the next one (specs.md D-040); the maintainer answers
  everything together in the review session at the end of the queue.
- Agents read [AGENTS.md](../AGENTS.md) first and load only the docs they need.

## Evidence the team is used

Tasks carry the acceptance criteria; reports and commits reference them, and agent commits
carry a `Co-Authored-By` trailer.
