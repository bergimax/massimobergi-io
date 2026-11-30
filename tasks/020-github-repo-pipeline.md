# 020 — GitHub repository and automatic publishing pipeline (AD-002, AD-005, AD-006, AD-007)
Status: done (closed 2026-11-30, task 020d; the first real publish stays in R-FINAL)
Type: ops
Depends on: 010, 018, 019 reviewed
Labels: ops, docs
Approved by maintainer: yes for the direction (chat 2026-11-30 "ok iniziamo"); every outward step needs his explicit approval at the moment (push, GitHub settings, SSH, firewall, DNS, Caddy, secrets, publishing). Approval of one step never covers another (release-ops.md gate). Per-step approvals are written in "Approvals log" below, with the date.

## Goal
The maintainer can see his project in a private GitHub repository, every change is checked automatically, reviewed branches show up on a protected preview, and the real site goes live only when he clicks "approve" on the `production` environment. Nothing a visitor sees changes in this task; the first real publish is a separate approval (R-FINAL), not part of 020.

## Scope
Today the project has **no git**. Three sub-tasks, to be run one at a time by the orchestrator, plus joint steps that only the maintainer can do. Languages: none touched (`site/dist/` stays byte-identical; the pipeline builds and checks both `it` and `en`).

| Part | Who | What |
|---|---|---|
| 020a | agent (local, no credentials) | `.gitignore`, private-data scan script, `git init -b main`, first local commit by explicit file list. **No remote, no push.** |
| J1 | joint | the maintainer creates the private GitHub repository; first push of `main` (explicit approval) |
| J2 | maintainer | GitHub settings: rulesets, Actions permissions, environments, secrets, variables |
| 020b | agent writes, maintainer reviews and merges | `.github/workflows/ci.yml`, `deploy.yml`, `ops/` helper files, `site/.nvmrc`; all on branch `task/020b-workflows`, merged by him only |
| 020c | agent prepares commands and rollback; maintainer approves each; Release/Ops executes only after approval | VPS: deploy user and restricted keys, directories, Caddy (preview, production root and headers), DNS `A` for `preview` (his action at Hostinger), first preview deploy, production **dry run** |

Files the Implementers may write (nothing else; `site/src/`, `site/public/`, copy, `docs/`, `specs.md`, `AGENTS.md` untouched; docs changes are only *proposed* in the Reports, the orchestrator applies them after APPROVE, as in task 010):
- 020a: `.gitignore` (root; `site/.gitignore` stays), `ops/check-private-data.sh` (and `ops/private-data-allowlist.txt` if needed), this task file, `.git/` (created).
- 020b: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, optional `.github/dependabot.yml` (P19), `ops/deploy/deploy-receive.sh`, `ops/deploy/post-deploy-checks.sh`, `ops/caddy/preview.caddy` (placeholders only), `site/.nvmrc`, optional `site/.htmlvalidate.json`.
- 020c: no repository files except Reports; changes happen on the VPS and at Hostinger, by approval.

This task is the exact task that authorises the Implementer to create `.github/` (AD-005: "agents never edit `.github/` or the VPS deploy setup unless that exact task says so"). The files are reviewed by the maintainer personally before merge.

### Inventory of the working copy (decided here; the maintainer can veto in G1)
| Path | In the repository? | Reason |
|---|---|---|
| `AGENTS.md`, `CLAUDE.md`, `README.md`, `specs.md` | yes | project process and decisions (AD-002); no private data (scanned) |
| `docs/` | yes | process, architecture, checks, deployment, SEO/GEO playbook |
| `.claude/agents/` | yes | agent definitions are process files, the same status as `docs/` (P6) |
| `.claude/settings.local.json` | **no** | local tool state (already ignored) |
| `tasks/*.md`, `tasks/.gitkeep`, `tasks/QUEUE.md` | yes | AD-002 "tasks stay as files"; they hold decisions and reports. Scan found only fake 11-digit test values and the public email already on the site |
| `tasks/006-baseline/` | **no** (ignored, stays on disk) | stale rollback copy of the Astro 6 `package.json`/lock/config: a second `package.json` inside the repo confuses audits and bots; Astro 6 is no longer a rollback target (advisories); history keeps the Astro 7 state (P13) |
| `site/` source: `src/`, `public/`, `scripts/`, `astro.config.mjs`, `vat.mjs`, `package.json`, `package-lock.json`, `tsconfig.json`, `.gitignore` | yes | the product. `package-lock.json` must be tracked for `npm ci` |
| `site/node_modules/`, `site/dist/`, `site/.astro/` (contains `dev.log`, `preview.log`) | **no** | generated |
| `Profile.pdf` | **no** | LinkedIn export, personal data (hard rule 1) |
| `Basic_LinkedInDataExport_11-29-2026.zip.zip` | **no** | same; matched by `Basic_LinkedInDataExport*` |
| `build/` (`build/facts.md`) | **no** | private facts extract (hard rule 1). A fresh clone has no facts sheet: agents get it from the orchestrator (P7) |
| `.env`, `site/.env*` | **no** | where the maintainer keeps `PUBLIC_VAT_NUMBER` locally (D-020: never in a file of the repository) |
| scratch, editor and backup files (`scratch/`, `tmp/`, `.vscode/`, `.idea/`, `*.swp`, `*.bak`, `*.log`, archives) | **no** | noise and accident risk |
| `.github/`, `ops/`, `site/.nvmrc` | yes (020b) | pipeline and reviewed server helper files, no secrets |

## Facts used
None from `build/facts.md`: no public copy is written. The public origin `https://massimobergi.io`, the six URLs of D-012 and the public host names (`preview.massimobergi.io`) are the only names used.

## Missing facts
Not in files, ever: the real VAT number (D-020; it exists only as the GitHub secret `PUBLIC_VAT_NUMBER` and in the maintainer's own local `site/.env`), PEC, phone, street address, any password, hash, token or private key. Not yet known and asked of the maintainer (see "Questions"): GitHub account or organisation name, repository name, his git identity, his GitHub plan, the VPS public IP (never written in files; not needed in the repository), his basic-auth password (he chooses it).

## Provisional decisions (D-040: implemented as recommended unless he says otherwise; none conflicts with a Decided row, see "Conflicts")
| ID | Decision | Recommendation | Alternative | Risk |
|---|---|---|---|---|
| P1 | Runner | GitHub-hosted `ubuntu-24.04` (a fixed label, not `latest`) | self-hosted runner on the VPS: **no** (a runner executes pull-request code with the host's network and files) | hosted runners are shared, hence pinned actions and no secrets in CI |
| P2 | Transport | `rsync` over SSH to a restricted key | `scp` (no delete, no atomic switch); pull-based (server runs `git pull` and builds: needs git credentials, Node and the VAT value on the VPS, and breaks AD-001 "the VPS stays static") | rsync needs `rsync` on the VPS (confirm) |
| P3 | Switch | release directory per commit plus a `current` symlink switched with an atomic `mv -T`; Caddy `root` becomes `<base>/current` | in-place `rsync --delete` into the web root (simplest, literal AD paths, not atomic: a visitor can hit a half-written site) | Caddy root path changes: the maintainer confirms at G9c; fallback is the alternative |
| P4 | Preview triggers | push to `main` **and** `task/**` (AD-006: "each reviewed branch"); production only from `main` | `main` only, as the orchestrator's brief said | one preview slot: the last push wins (concurrency group) |
| P5 | VPS identity | one system user `deploy`, two keys with different forced arguments (`production`, `preview`), each key writes only its own base | two users | one user = fewer accounts; separation comes from the forced argument, tested in 020c |
| P6 | `tasks/` and `.claude/` in the repo | yes (AD-002) | separate private repo for process files | if the repo were ever made public the process files go public; scan before any visibility change |
| P7 | `build/` | not in git | a private second repo for facts | the facts sheet lives only on his machine; back it up himself |
| P8 | HTML and link checks in CI | `npx --yes html-validate@<exact>` and `linkinator@<exact>` pinned to the versions the Tester used, in the job without secrets | add them to `devDependencies` (changes `package.json` and the lock: a separate approval); leave them manual | `npx` downloads at run time: exact version only; the package versions are recorded in the Report |
| P9 | Failed post-deploy check on production | automatic switch back to the previous release, then the job fails | stop and leave the broken release live until he decides | the key must still be present for the switch back: the cleanup step runs last |
| P10 | Preview build and checks | built **without** the VAT number; post-deploy preview checks are unauthenticated only (401, `X-Robots-Tag`, `robots.txt`); his basic-auth password is never in GitHub | give CI the password to run `check-seo --base` on the preview (impossible anyway: `fetch` rejects credentials in the URL) | the preview footer lacks the VAT line: expected |
| P11 | GitHub plan features | assume environments with required reviewers and rulesets are available on the maintainer's plan | if his plan lacks them for private repos (to be confirmed on GitHub's current plan page): upgrade the plan, or production only by `workflow_dispatch` that he starts himself plus a typed confirmation input (weaker: no separate approver) | **the gate AD-005 depends on this**; asked in Q3 |
| P12 | Node version source | new `site/.nvmrc` with `22.23.5`, read by CI and by `nvm`; `package.json` has **no** `engines` field today (the brief assumed one); adding `"engines"` is a separate small change for the maintainer | add `engines` in 020b (touches `package.json`) | CI fails if `node -v` differs from `.nvmrc` (no floating version) |
| P13 | `tasks/006-baseline/` | ignored, kept on disk | commit it | see inventory |
| P14 | Git identity of commits | the maintainer's existing git identity; for the email he may choose his GitHub `noreply` address so that no personal address sits in history | his real email | history cannot be cleaned later without a force-push |
| P15 | First commit | one commit "Import the site, docs and task history" | two (process files, then site) | a single commit is easier to scan once |
| P16 | Hooks | none (out of scope); the same scan runs by hand before every commit and in CI | pre-commit hook | agents might bypass a hook; CI cannot be bypassed |
| P17 | `npm ci --ignore-scripts` | try it; keep it only if build and `check:all` still pass; record the result | plain `npm ci` | install scripts of dependencies run next to the deploy key if allowed |
| P18 | Cache | no npm cache in the deploy workflow (cache poisoning); none in CI either (the site is small) | `cache: npm` in CI | slower builds |
| P19 | Dependabot | optional `.github/dependabot.yml` for the `github-actions` ecosystem only, weekly, so SHA pins get update PRs | none: pins age silently | PRs are reviewed by him like any other |

## Part 1 — 020a: local git and ignore (agent, no credentials)
Steps (the Implementer runs read-only checks first and records only "set/not set" for identity, never the email):
1. `git --version` (needs `-b main`, git >= 2.28), `git config --global --get user.name`, `git config --global --get user.email`, and the same with `--local`. **If name or email is unset, stop and ask (Q4); never invent, never set one.**
2. Write the root `.gitignore` (rule groups below), keeping the existing three groups.
3. Write `ops/check-private-data.sh` (modes `--staged`, `--tracked`, `--files <list>`): (a) forbidden names among the files given; (b) content patterns over text files: private-key headers, token prefixes (`ghp_`, `github_pat_`, `gho_`, `AKIA`), a bcrypt hash shape, `PUBLIC_VAT_NUMBER=` followed by digits, an 11-digit number not in the reviewed allow-list (the fake test values already in tasks: all-zero, `12345678901`, all-nine, one all-zero-ending-39 value), `+39`/`0039` phone shape, `@pec.`, an Italian tax-code shape, an IBAN shape, `.htpasswd`-style `user:$apr1$`. It prints `path:line: <rule name>` and **never the matched text**; exit 1 on any hit not in `ops/private-data-allowlist.txt` (entries `path|rule`, no values, reviewed by the Reviewer: the public email in `site/src/content/site.ts`, `site/public/llms.txt` and the check scripts, and the pattern text quoted in task files). Last line `private-data scan: N files, F forbidden names, H pattern hits (A allow-listed)`.
4. `git init -b main`; do not add a remote.
5. `git ls-files --others --exclude-standard | sort > $S/candidates.txt`; review every line against the inventory table; write the reviewed list `$S/reviewed-list.txt`. (`S` = scratchpad, outside the repository.)
6. Run the scan on the reviewed list; fix or allow-list each hit with the Reviewer.
7. Stage by file list: `git add --pathspec-from-file=$S/reviewed-list.txt`. Never `git add -A`, `git add .`, `git commit -a`.
8. Commit with the maintainer's identity. Message: short imperative subject (process.md "Commit style"), a body saying why, and **last line the attribution the harness requires** for the Implementer's model (form: `Co-Authored-By: <model name> <noreply@anthropic.com>`; the Implementer confirms the exact name it runs as). Suggested subject: `Import the site, docs and task history`.
9. Stop. The commit stays local; nothing is pushed.

`.gitignore` groups (planned content; the Implementer may reorder):
```
# Private: personal data and generated private extracts, never commit
Profile.pdf
Basic_LinkedInDataExport*
/build/
*.pdf
*.zip
*.csv
# Secrets and keys
.env
.env.*
!.env.example
*.pem
*.key
*.p12
*.pfx
*.kdbx
id_rsa*
id_ed25519*
id_ecdsa*
.htpasswd
.netrc
secrets/
*.secret
# Scratch, backups, logs, editors, OS
scratch/
tmp/
backups/
*.bak
*.orig
*.swp
*.tgz
*.tar.gz
*.log
.vscode/
.idea/
.DS_Store
Thumbs.db
# Local tool state
.claude/settings.local.json
# Build output and dependencies, at any depth
node_modules/
dist/
.astro/
# Stale rollback copy (task 006)
tasks/006-baseline/
```
(`*.pdf`, `*.zip`, `*.csv` are deliberate: a future legitimate file needs an explicit `!` rule and a decision.)

### Acceptance criteria 020a (A)
`S` = scratchpad path. Python only in the scratchpad, `python3 -I`.
- **A1 Preconditions recorded.** `git --version` >= 2.28; identity reported as "set (global/local)" or "not set -> stopped, asked". No value pasted.
- **A2 Ignore rules cover the private names.** In the real repo after `git init`: `git check-ignore -v Profile.pdf Basic_LinkedInDataExport_11-29-2026.zip.zip build/facts.md .env site/.env site/.env.production key.pem id_ed25519 x.zip data.csv notes.pdf site/node_modules/x site/dist/index.html site/.astro/dev.log .claude/settings.local.json tasks/006-baseline/package.json scratch/a.txt .vscode/settings.json` prints one matching rule per name, none missing; `git check-ignore -v .env.example site/package.json site/package-lock.json site/src/pages/index.astro tasks/020-github-repo-pipeline.md` prints nothing (exit 1: not ignored).
- **A3 Ignored list visible.** `git status --short --ignored | grep '^!!'` lists `Profile.pdf`, the LinkedIn zip, `build/`, `site/node_modules/`, `site/dist/`, `site/.astro/`, `tasks/006-baseline/` (pasted).
- **A4 Candidate list reviewed.** `candidates.txt` is pasted grouped by directory with counts; `grep -iE '(^|/)(Profile\.pdf|Basic_LinkedIn|build/|\.env|.*\.(pem|key|zip|pdf|csv)|node_modules/|dist/|\.astro/)' $S/candidates.txt` prints nothing; every path matches a "yes" row of the inventory; the Reviewer signs the list.
- **A5 Scan passes on the candidate list**, exit 0, last line printed, hit list pasted as `path:rule` pairs with the reason for each allow-listed entry (all public email, fake test numbers or quoted patterns). The report states that the scan **cannot know the real VAT/PEC/phone**.
- **A6 Scan proven by plants** (scratch clone only, never in the real repo; secrets built at test time with `printf`, not stored): each of the following makes the scan exit 1 and print a rule name but not the planted text: `Profile.pdf` force-added (`git add -f`), `build/facts.md` force-added, a `.env`, a `key.pem`, a fake `ghp_`+36 characters, a PEM header line, an unlisted 11-digit number, `+39 ` plus digits, an `@pec.` address, a bcrypt-shaped string. `... 2>&1 | grep -c 'ghp_'` prints 0. A clean scratch clone exits 0 (control).
- **A7 First commit staged by explicit list.** `git diff --cached --name-only | sort | diff - $S/reviewed-list.txt` prints nothing; `git status --short | grep -v '^A '` prints nothing; the Implementer lists every `git add`/`git commit` command it ran; none is `-A`, `.`, `-a`.
- **A8 Nothing forbidden is tracked.** After the commit: `git ls-files | grep -iE '(^|/)(Profile\.pdf|Basic_LinkedIn|build/|\.env|node_modules/|dist/|\.astro/)|\.(pem|key|zip|pdf|csv)$'` prints nothing; `bash ops/check-private-data.sh --tracked` exits 0; `git ls-files | wc -l` equals the reviewed list count; the five largest tracked files are listed (expect `site/package-lock.json` and `site/public/og-image.png` only, no surprise binary).
- **A9 The maintainer's own denylist check (optional, his command, his file).** He may put the real VAT, PEC, phone and street values, one per line, in a file outside the repository (mode 600, e.g. in his home directory) and run `git grep -I -l -F -f <that file>`: expected exit 1 and no output. The agent never creates, reads or is given that file.
- **A10 Commit facts.** `git branch --show-current` = `main`; `git log --oneline | wc -l` = 1; `git log -1 --format=%B | tail -1` shows the attribution line; the author is the configured identity (not printed in the report); `git status --short` is empty; `git remote -v` prints nothing; `ls .git/hooks | grep -v '\.sample$'` prints nothing.
- **A11 A fresh clone builds the site (proves nothing needed was ignored).** `git clone <repo path> $S/clone && cd $S/clone/site && npm ci --ignore-scripts && env -u PUBLIC_VAT_NUMBER npm run build && npm run check:all` exits 0 (if `--ignore-scripts` breaks the build, record it and use plain `npm ci`: P17). `cd dist && find . -type f -print0 | sort -z | xargs -0 sha256sum` equals the same listing of the working copy's `site/dist/` (or each difference is explained). `ls $S/clone` shows no `Profile.pdf`, no `build/`, no zip.
- **A12 The site is untouched.** sha256 listing of `site/src site/public site/scripts site/package.json site/package-lock.json site/astro.config.mjs site/vat.mjs` before and after: identical; `site/dist/` listing identical (14 files today).
- **A13 Standing.** No private value, no price, no forbidden title in the new files: `grep -nE '\+39|tel:|@pec|\b[0-9]{11}\b|\bvia [A-Z]' .gitignore ops/check-private-data.sh` shows only the scan's own pattern text (listed); `grep -niE 'ingegnere|\bing\.|prezz|\bprice|€|DA COMPILARE|ipotesi' .gitignore ops/check-private-data.sh` prints nothing. Both languages remain present with `it`, `en`, `x-default`: `npm run check:hreflang` exit 0 (A11). The checks of `docs/testing.md` pass on the clone's `dist/`.
- **A14 Rollback.** Documented and tried in a scratch copy: undo = `rm -rf .git` in the working copy (only metadata; no site file is touched) and restore the previous `.gitignore` from `$S/gitignore.before`; asked before it is run for real.

## Part 2 — J1: the repository and the first push (joint)
Maintainer, in the GitHub web interface (no agent has access):
1. Create a **private** repository `<owner>/<repo>` (suggested name `massimobergi-io`; Q1/Q2). **Do not** add a README, `.gitignore`, licence or any auto-generated file (the first push must be into an empty repository). Default branch: `main`.
2. Plan check (Q3): Settings -> Environments and Rules must offer required reviewers and rulesets for this private repository; if not, tell the orchestrator before 020b (P11).
3. Push authentication, his choice (recommended: A):
   - **A. A repository SSH key with write access**, scope = this one repository: on his PC `ssh-keygen -t ed25519 -f ~/.ssh/massimobergi_github -C "massimobergi github push"`, add the `.pub` content in the repository's Settings -> Deploy keys with "Allow write access", and an entry `Host github-massimobergi` with `IdentityFile ~/.ssh/massimobergi_github` and `IdentitiesOnly yes` in his `~/.ssh/config`. The remote is `git@github-massimobergi:<owner>/<repo>.git`. This is a different key from the VPS deploy key.
   - B. `gh auth login` (device flow, by him in his terminal). The token lives in `gh`'s own store; its scope covers the account, which is wider.
   The agent never asks for, prints or stores a token or private key, and never writes one to a file. Pull requests are opened and merged by him in the web interface.
4. He gives the agent the remote URL **only** (no credentials).
5. **First push, explicit approval** (G5): the agent runs the scan on the committed tree (A8), shows `git log --stat -1 | head` and the tracked-file count, then `git remote add origin <url>` and `git push -u origin main`, one branch only, no tags, no `--force`, no other branch. Nothing under `.github/` exists yet, so nothing runs.

### Acceptance criteria J1
- **J1.1** Before the push, `bash ops/check-private-data.sh --tracked` exit 0 and `git ls-files | wc -l` unchanged since 020a.
- **J1.2** `git remote -v` shows exactly one remote `origin` and the URL he gave; `git branch -r` shows only `origin/main`; `git ls-remote origin` shows only `refs/heads/main`.
- **J1.3** In the GitHub interface (his check, or `git ls-remote`) the repository is private; the file list on GitHub contains no `Profile.pdf`, zip, `build/` or `.env`.
- **J1.4** `git status` clean; `git log origin/main..main` empty.
- Rollback: if anything private was pushed, follow the leak-response note (before any other step); a wrong remote: `git remote remove origin` (local, harmless). An empty repository can be deleted by him in the web interface.

## Part 3 — J2: GitHub settings (maintainer; the agent writes the checklist, he clicks)
Do in this order after the first push. Each is his action; he ticks it in the Approvals log.
1. Settings -> Actions -> General: allow actions from GitHub only (`actions/*`) plus the pinned ones used; workflow permissions "Read repository contents" (read-only default `GITHUB_TOKEN`); "Require approval for all outside collaborators" for fork pull-request workflows (there are none today).
2. Ruleset (or branch protection) on `main`: require a pull request before merging; block force pushes; block deletion; require the status check `ci / check`; no bypass list. (A solo maintainer cannot require a second reviewer: his merge of his own pull request is the approval of AD-002; the Reviewer's APPROVE stays in the task file.)
3. Environments: **`production`** with required reviewer = himself, "prevent self-review" **off** (he is the only person; on would block him), deployment branches limited to `main`; **`preview`** without reviewers, deployment branches `main` and `task/**`. Both must exist before the workflows reference them (a missing environment is created **without protection** on first use: the misconfiguration risk below).
4. Secrets and variables, from the inventory below, in this order; `DEPLOY_ENABLED` last (G10).
5. Optional: secret scanning and push protection if his plan offers them for private repositories.

## Part 4 — 020b: workflow files (agent writes on branch `task/020b-workflows`; he reviews and merges)
Planned content below. **The Implementer writes the real files**, resolves every `<FULL-SHA>` (the commit SHA the tag points to, annotated tags dereferenced, tag recorded in the comment, checked with the GitHub API or `git ls-remote`), and never guesses a SHA: without network access the Implementer stops and reports. Nothing here runs anything outward until the maintainer creates the secrets and sets `DEPLOY_ENABLED=true`. `ci.yml` has no secrets at all.

`.github/workflows/ci.yml`
```yaml
name: ci
on:
  pull_request:                       # never pull_request_target
  push:
    branches-ignore: ['main', 'task/**']   # main and task/** are checked by deploy.yml, which calls this file
  workflow_call:
    inputs:
      ref:
        type: string
        required: false
permissions:
  contents: read
concurrency:
  group: ci-${{ inputs.ref || github.event.pull_request.number || github.ref }}
  cancel-in-progress: true
jobs:
  check:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<FULL-SHA> # v<N>
        with:
          ref: ${{ inputs.ref || github.sha }}
          persist-credentials: false
      - name: Private-data scan of the tracked tree
        run: bash ops/check-private-data.sh --tracked
      - uses: actions/setup-node@<FULL-SHA> # v<N>
        with:
          node-version: '22.23.5'            # equal to site/.nvmrc, compared in the next step
          package-manager-cache: false       # input exists from setup-node v5; drop if the pinned version lacks it
      - name: node -v must equal site/.nvmrc
        run: test "$(node -v)" = "v$(cat site/.nvmrc)"
      - name: Install (no lifecycle scripts, P17)
        working-directory: site
        run: npm ci --ignore-scripts
      - name: Build without PUBLIC_VAT_NUMBER (on purpose)
        working-directory: site
        run: |
          test -z "${PUBLIC_VAT_NUMBER-}"
          npm run build
      - name: Pre-publish checks (astro check, seo, hreflang, parity, keyfacts)
        working-directory: site
        run: npm run check:all
      - name: Content checks of docs/testing.md
        working-directory: site
        run: |
          if grep -rniE 'ingegnere|\bing\.' dist/; then echo 'forbidden title'; exit 1; fi
          if grep -rniE '€|\beuros?\b|prezz|\bprice' dist/; then echo 'price'; exit 1; fi
          if grep -rniE 'DA COMPILARE|ipotesi' dist/; then echo 'placeholder'; exit 1; fi
          # the certificate and "engineer" greps need a human reading: they stay Tester checks
      - name: Sitemap is well-formed XML
        working-directory: site
        run: command -v xmllint >/dev/null || sudo apt-get install -y --no-install-recommends libxml2-utils; xmllint --noout dist/sitemap.xml
      - name: HTML validity (version pinned, P8)
        working-directory: site
        run: npx --yes html-validate@<EXACT> 'dist/**/*.html'        # config as used by the Tester
      - name: Links and anchors (version pinned, P8)
        working-directory: site
        run: npx --yes linkinator@<EXACT> dist --recurse --check-fragments --skip '^https?://'   # confirm flags with --help
      - uses: actions/upload-artifact@<FULL-SHA> # v<N>
        with:
          name: site-dist
          path: site/dist
          retention-days: 7
          if-no-files-found: error
```

`.github/workflows/deploy.yml`
```yaml
name: deploy
on:
  push:
    branches: ['main', 'task/**']     # P4
  workflow_dispatch:                   # rollback: redeploy an earlier commit of main
    inputs:
      ref:
        description: 'Commit SHA on main to (re)deploy to production'
        required: true
      dry_run:
        type: boolean
        default: true
permissions:
  contents: read
defaults:
  run:
    shell: bash
jobs:
  ci:
    uses: ./.github/workflows/ci.yml
    with:
      ref: ${{ inputs.ref }}

  preview:
    needs: ci
    if: ${{ github.event_name == 'push' && vars.DEPLOY_ENABLED == 'true' }}
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    environment: preview
    concurrency: { group: preview, cancel-in-progress: true }
    steps:
      - uses: actions/download-artifact@<FULL-SHA> # v<N>
        with: { name: site-dist, path: dist }
      - name: Do not ship the allow-all robots.txt to the preview (AD-006)
        run: rm -f dist/robots.txt          # Caddy also answers /robots.txt itself; both layers on purpose
      - name: Install the key and the pinned host key
        env:
          DEPLOY_SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          DEPLOY_KNOWN_HOSTS: ${{ vars.DEPLOY_KNOWN_HOSTS }}
        run: |
          umask 077; install -d ~/.ssh
          printf '%s\n' "$DEPLOY_SSH_KEY" > ~/.ssh/deploy_key
          printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > ~/.ssh/known_hosts
      - name: Upload to a new release directory and switch
        env: { DEPLOY_HOST: '${{ vars.DEPLOY_HOST }}', DEPLOY_USER: '${{ vars.DEPLOY_USER }}' }
        run: |
          SSH="ssh -i $HOME/.ssh/deploy_key -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$HOME/.ssh/known_hosts"
          rsync -rlt --delete --chmod=D755,F644 -e "$SSH" dist/ "$DEPLOY_USER@$DEPLOY_HOST:$GITHUB_SHA/"
          $SSH "$DEPLOY_USER@$DEPLOY_HOST" "activate $GITHUB_SHA"
      - name: Unauthenticated preview checks (P10)
        env: { PREVIEW_URL: '${{ vars.DEPLOY_BASE_URL }}' }
        run: bash ops/deploy/post-deploy-checks.sh --preview "$PREVIEW_URL"
      - name: Remove the key
        if: always()
        run: rm -f ~/.ssh/deploy_key ~/.ssh/known_hosts

  production:
    needs: [ci, preview]
    if: >-
      ${{ !cancelled() && vars.DEPLOY_ENABLED == 'true' && github.ref == 'refs/heads/main'
      && needs.ci.result == 'success'
      && (needs.preview.result == 'success' || github.event_name == 'workflow_dispatch') }}
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    environment: production              # required reviewer = the maintainer: his approval is the publish gate
    concurrency: { group: production, cancel-in-progress: false }
    steps:
      - uses: actions/checkout@<FULL-SHA> # v<N>
        with:
          ref: ${{ inputs.ref || github.sha }}
          fetch-depth: 0
          persist-credentials: false
      - name: The commit must be on main
        run: git merge-base --is-ancestor HEAD origin/main
      - uses: actions/setup-node@<FULL-SHA> # v<N>
        with: { node-version: '22.23.5', package-manager-cache: false }
      - run: test "$(node -v)" = "v$(cat site/.nvmrc)"
      - run: npm ci --ignore-scripts
        working-directory: site
      - name: Build with the VAT number (secret; no key on this runner yet; never echoed)
        working-directory: site
        env:
          PUBLIC_VAT_NUMBER: ${{ secrets.PUBLIC_VAT_NUMBER }}
        run: |
          set +x
          test -n "$PUBLIC_VAT_NUMBER" || { echo 'PUBLIC_VAT_NUMBER secret is empty: refusing to publish without the legal footer'; exit 1; }
          echo "::add-mask::$PUBLIC_VAT_NUMBER"
          npm run build
      - name: Same checks as CI on the production build
        working-directory: site
        run: |
          npm run check:all
          # footer carries an 11-digit number on exactly the six pages: counts only, never the value
          n=$(grep -rlE '[0-9]{11}' dist --include=index.html | wc -l); echo "pages with the footer number: $n"; test "$n" = 6
      - name: Install the key and the pinned host key (after every npm step)
        env:
          DEPLOY_SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          DEPLOY_KNOWN_HOSTS: ${{ vars.DEPLOY_KNOWN_HOSTS }}
        run: |
          umask 077; install -d ~/.ssh
          printf '%s\n' "$DEPLOY_SSH_KEY" > ~/.ssh/deploy_key
          printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > ~/.ssh/known_hosts
      - name: Upload (dry run lists the files only) and switch
        id: release
        env:
          DEPLOY_HOST: ${{ vars.DEPLOY_HOST }}
          DEPLOY_USER: ${{ vars.DEPLOY_USER }}
          DRY: ${{ github.event_name == 'workflow_dispatch' && inputs.dry_run }}
        run: |
          SHA=$(git rev-parse HEAD)
          SSH="ssh -i $HOME/.ssh/deploy_key -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$HOME/.ssh/known_hosts"
          if [ "$DRY" = true ]; then
            rsync -rltn -i --delete --chmod=D755,F644 -e "$SSH" site/dist/ "$DEPLOY_USER@$DEPLOY_HOST:$SHA/"
            echo 'dry run: nothing activated'; exit 0
          fi
          rsync -rlt --delete --chmod=D755,F644 -e "$SSH" site/dist/ "$DEPLOY_USER@$DEPLOY_HOST:$SHA/"
          out=$($SSH "$DEPLOY_USER@$DEPLOY_HOST" "activate $SHA"); echo "$out"
          echo "previous=$(printf '%s\n' "$out" | sed -n 's/^previous=//p')" >> "$GITHUB_OUTPUT"
      - name: Post-deploy checks (R-005 section D) on the live site
        if: ${{ !(github.event_name == 'workflow_dispatch' && inputs.dry_run) }}
        run: |
          bash ops/deploy/post-deploy-checks.sh --production https://massimobergi.io site/dist
          (cd site && node scripts/check-seo.mjs --base https://massimobergi.io)
      - name: Switch back to the previous release if a check failed (P9)
        if: ${{ failure() && steps.release.outputs.previous != '' && steps.release.outputs.previous != 'none' }}
        env: { DEPLOY_HOST: '${{ vars.DEPLOY_HOST }}', DEPLOY_USER: '${{ vars.DEPLOY_USER }}', PREV: '${{ steps.release.outputs.previous }}' }
        run: ssh -i "$HOME/.ssh/deploy_key" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$HOME/.ssh/known_hosts" "$DEPLOY_USER@$DEPLOY_HOST" "activate $PREV"
      - name: Remove the key
        if: always()
        run: rm -f ~/.ssh/deploy_key ~/.ssh/known_hosts
```
Notes for the Implementer: the production build is **not** the CI artifact (the VAT number is a build-time value, so production rebuilds the same commit; the CI artifact is what the preview serves); no artifact is uploaded from the production job (the VAT number would be kept for the retention period); `ops/deploy/post-deploy-checks.sh --production <url> <dist>` implements the list below in `curl` only (it never needs the key); the `rsync` destination is relative to the forced `rrsync` root, so it can only be a directory under `<base>/releases/`; the web root itself is never an rsync target.

`ops/deploy/post-deploy-checks.sh` (from R-005 section D, `curl` only, one line per check, exit 1 on the first failure, prints no secrets):
- production: the six sitemap URLs answer 200 with no redirect and each body is byte-identical to the built page (`curl -s URL | cmp - site/dist/.../index.html`, which also proves the three `<link rel="alternate">` and the reciprocity already checked on `dist/`); `/sitemap.xml` has an XML content type and equals `dist/sitemap.xml`; `/robots.txt` byte-identical to `dist/robots.txt`; **`/llms.txt` content type `text/plain; charset=utf-8`** (hard gate); icons and `og-image.png` 200; one-hop redirects: `/en` -> `/en/`, `/privacy/index.html` -> `/privacy/` (and the other `index.html` forms), `www` -> apex, `http` -> `https`; **no `X-Robots-Tag`**; `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` present; compression with `Accept-Encoding: gzip`.
- preview (`--preview`): `/` answers **401** with `X-Robots-Tag: noindex, nofollow` and a `WWW-Authenticate: Basic` header; `/robots.txt` answers 200 and is exactly `User-agent: *` / `Disallow: /`; `/sitemap.xml` answers 401; the certificate is valid (no `-k`).
- Not automated: the crawler-fetch counts, Search Console, the GEO prompt run (R-005 D, other owners).

### Acceptance criteria 020b (B)
- **B1 Files and scope.** `git diff --stat main...task/020b-workflows` lists only the 020b files above; `site/src`, `site/public`, `docs/`, `specs.md`, `AGENTS.md`, `package.json`, `package-lock.json` untouched (`git diff main...task/020b-workflows -- site/package.json site/package-lock.json` empty); `site/.nvmrc` contains exactly `22.23.5`; `node -v` here is `v22.23.5`.
- **B2 YAML parses and lints.** `actionlint` if installed, else each workflow parsed with the `yaml` package already in `site/node_modules` from a scratch script: no error. `bash -n` and, if present, `shellcheck` on both `ops/deploy/*.sh` and `ops/check-private-data.sh`.
- **B3 Pinned actions.** `grep -nE '^\s*-?\s*uses:' .github/workflows/*.yml | grep -vE '@[0-9a-f]{40} # v[0-9]|uses: \./\.github/workflows/ci\.yml'` prints nothing; each SHA verified against its tag (command and output pasted, no SHA guessed).
- **B4 Least privilege.** `grep -n 'permissions' -A2 .github/workflows/*.yml` shows top-level `contents: read` and no job with `write`; `grep -nE 'pull_request_target|workflow_run' .github/workflows/*.yml` prints nothing; `grep -c 'secrets\.' .github/workflows/ci.yml` prints 0; every `secrets.` in `deploy.yml` sits in a job that has `environment:`.
- **B5 Hard gates present.** `environment: production` appears exactly once and `environment: preview` exactly once; every deploy job has `vars.DEPLOY_ENABLED == 'true'` in its `if`; every job has `timeout-minutes`; `concurrency` present on CI and on both deploy jobs; the production job refuses a commit that is not an ancestor of `origin/main`.
- **B6 No leak path.** `grep -nE 'set -x|printenv|\benv\b *$|echo[^#]*(VAT|SSH_KEY)|ssh-keyscan|StrictHostKeyChecking=no|UserKnownHostsFile=/dev/null' .github/workflows/*.yml ops/deploy/*.sh` prints nothing; `PUBLIC_VAT_NUMBER` appears only in the production build step's `env` and its mask line; no `upload-artifact` in the production job; the key is written after the last `npm` step and removed by an `if: always()` step.
- **B7 No rsync into the web root.** Every `rsync` target is `...:$SHA/` (a release directory); `grep -n -- '--delete' .github/workflows/*.yml` shows it only on those lines. The preview payload has `robots.txt` removed.
- **B8 The CI commands pass locally** in a scratch clone (this is the nearest thing to a run before the first push): `npm ci --ignore-scripts`, build with `PUBLIC_VAT_NUMBER` unset, `npm run check:all`, the three content greps (no output), `xmllint --noout dist/sitemap.xml`, html-validate and the link check at the pinned versions: all exit 0; the Implementer records tool versions and whether `xmllint` exists on the runner image (R-005 D: confirm), installed by the `apt-get` fallback if not.
- **B9 The checks bite.** In the scratch clone, one planted defect each makes the matching step exit non-zero: a broken internal link, a broken `#anchor`, an `<h1>` removed, the word "Ingegnere" added, a price added, the hreflang `en` alternate removed. Each result pasted.
- **B10 Production build path with a fake value.** In the scratch clone only, `PUBLIC_VAT_NUMBER=12345678901 npm run build && npm run check:all` exits 0 and `grep -rlE '[0-9]{11}' dist --include=index.html | wc -l` prints 6 (fake value, never the real one); with the variable unset or 10 digits the build or the guard step fails with the one-line message; `grep -rn 12345678901 .` outside `dist/` of the scratch finds nothing in the repository.
- **B11 Deploy script sandbox.** `ops/deploy/deploy-receive.sh` is exercised in a scratch directory (a copy with the two base paths substituted): `activate` with a non-hex argument, with a missing release, with an extra argument, an unknown verb, an empty command and `bash -c id` all exit non-zero with "command not allowed" or "release missing" and change nothing; `activate <hex>` on a prepared release switches `current` atomically (`readlink` before/after), prints `previous=...`, and prunes only 40-hex directories older than the newest five plus the current and the previous. The `rsync --server` path is proven live in 020c.
- **B12 Preview robots is not overwritten.** `grep -n 'robots' .github/workflows/deploy.yml ops/caddy/preview.caddy` shows both layers (file removed from the payload, `respond` in Caddy) and the preview check of the exact body.
- **B13 SEO review.** The SEO expert reads `post-deploy-checks.sh`, the preview handling and the production header list against `docs/seo-geo.md` and R-005 D (this touches robots serving; process step 5). No open P1.
- **B14 Standing.** No private value anywhere: `ops/check-private-data.sh --tracked` exit 0 on the branch; no price, no forbidden title in the new files (`grep` as in A13); the site pages are unchanged (`site/dist/` listing identical to 020a's; both languages and `it`/`en`/`x-default` still pass `check:hreflang`); checks of `docs/testing.md` pass.
- **B15 Rollback.** Revert the merge commit of the branch (`git revert -m 1 <merge>`) or delete the branch before merge; nothing outward exists yet. `DEPLOY_ENABLED` unset = every deploy job skipped.
- **B16 Real CI run after the push (needs G7).** After he pushes the branch and opens the pull request, the `ci / check` run is green on GitHub, its log is pasted without any secret (there is none), `node -v` shows `v22.23.5`, the `site-dist` artifact exists, and `deploy.yml` shows all deploy jobs **skipped** because `DEPLOY_ENABLED` is not set.

## Part 5 — 020c: VPS, Caddy, DNS, preview (maintainer approves each step; Release/Ops executes; agent prepares)
Rules for the whole part: one step at a time; before each, the agent shows the exact commands, the verification and the rollback; he approves ("ok step Cx"); a backup comes first; a lockout test comes before an SSH change is closed; no secret, hash, key or IP is written into the task or the report. Steps C0 to C9 below are **planned content**: Release/Ops finalises them after the read-only inspection C0.
Out of this task and kept as follow-ups: **021** form service (AD-003, D-017, D-029), **022** Umami (AD-004, D-019), **023** Uptime Kuma (AD-008), **024** Search Console/Bing DNS TXT (D-026). They reuse nothing from 020 except the Caddy file and the same approval rhythm.

| Step | Who | Planned commands (finalised after C0) | Verify | Rollback |
|---|---|---|---|---|
| C0 read-only inspection (approval to SSH needed) | maintainer runs, or approves the agent | `caddy version`; `sudo cat /etc/caddy/Caddyfile`; `ls -ld /var/www /var/www/*`; `getent passwd deploy`; `sudo sshd -T \| grep -Ei '^(allowusers\|allowgroups\|passwordauthentication\|permitrootlogin\|pubkeyauthentication)'`; `rsync --version \| head -1; command -v rrsync`; `sudo ufw status`; `systemctl is-active fail2ban`; `dig +short A massimobergi.io` | output reviewed; Caddy >= 2.8 expected for `basic_auth` (older: `basicauth`); `rsync` and `rrsync` present (install `rsync` is a package change: ask) | none (read-only) |
| C1 backups | Release/Ops after approval | `sudo cp -a /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak-$(date +%F-%H%M)`; the site tarball of `docs/deployment.md` step 2; a manual hPanel snapshot by him (AD-007) | `ls -l` shows both files | delete the copies (non-destructive to the site) |
| C2 deploy user | Release/Ops after SSH-config approval | `sudo adduser --system --group --home /home/deploy --shell /bin/sh deploy` (a shell must exist because sshd runs the forced command through it; interactive use is blocked by the forced command and `restrict`); `sudo install -d -o root -g root -m 755 /home/deploy/.ssh` and an `authorized_keys` owned by root (`644`) so `deploy` cannot edit its own keys; if `AllowUsers`/`AllowGroups` is set, add `deploy` in a drop-in under `/etc/ssh/sshd_config.d/`, then `sudo sshd -t` and reload **with a second session already open**; no sudoers entry, no password | `id deploy`; `sudo passwd -S deploy` shows locked; `sudo sshd -T -C user=deploy,host=x,addr=1.2.3.4 \| grep -i allowusers` | `sudo deluser --system deploy`; remove the drop-in; `sshd -t`; reload |
| C3 directories | Release/Ops | `sudo install -d -o deploy -g deploy -m 755 /var/www/massimobergi.io/releases /var/www/preview /var/www/preview/releases`; `sudo chown deploy:deploy /var/www/massimobergi.io` (the symlink must be switchable; the placeholder `index.html` stays where it is, unused after C5) | `ls -ld` shows the owners; Caddy can still read (`sudo -u caddy test -r /var/www/massimobergi.io/index.html`) | `sudo chown` back to the previous owner recorded in C0 |
| C4 initial releases | Release/Ops | as `deploy`: `releases/initial/` containing a copy of today's placeholder `index.html`, `ln -s releases/initial current`; same for preview with a one-line page and `<meta name="robots" content="noindex">` | `readlink current` = `releases/initial` | `rm` the new directories and the symlink (they contain only copies) |
| C5 production root and headers | Release/Ops after a Caddy approval | in the `massimobergi.io` block change `root * /var/www/massimobergi.io` to `root * /var/www/massimobergi.io/current`; keep `www` -> apex, the three security headers, compression; add `header` for `/llms.txt` `Content-Type "text/plain; charset=utf-8"` **only if** `curl -sI` of the new build shows it missing (Caddy's `.txt` default may already be right: test first); `sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy` | `curl -sI https://massimobergi.io/` 200; `curl -s https://massimobergi.io/ \| cmp - /var/www/massimobergi.io/releases/initial/index.html` silent; `www` still redirects | `sudo cp -a /etc/caddy/Caddyfile.bak-<stamp> /etc/caddy/Caddyfile && sudo caddy validate ... && sudo systemctl reload caddy` |
| C6 DNS `A` for `preview` | **maintainer** at Hostinger | add `A` `preview` -> the same IPv4 as the apex, short TTL; no `AAAA` | `dig +short A preview.massimobergi.io` equals `dig +short A massimobergi.io` **before** C8 (Caddy requests the certificate at reload; a missing record only produces retries, but avoid them) | remove the record |
| C7 basic-auth hash | **maintainer** | he runs `caddy hash-password` and types the password himself; he pastes the hash into the Caddyfile on the VPS himself; the agent only provides the placeholder `<BCRYPT_HASH>`; the password goes to his password manager and nowhere else | n/a | n/a |
| C8 preview block | Release/Ops after approval | append `ops/caddy/preview.caddy` (planned content below) with his hash; `caddy validate`; reload | `curl -sI https://preview.massimobergi.io/` -> 401, `X-Robots-Tag: noindex, nofollow`, `WWW-Authenticate: Basic`; `curl -s https://preview.massimobergi.io/robots.txt \| cmp - <(printf 'User-agent: *\nDisallow: /\n')` silent; valid certificate (no `-k`); he logs in once in a browser and sees the initial preview page | restore the Caddyfile backup, validate, reload; remove the DNS record |
| C9 deploy keys and wrapper | maintainer generates keys; Release/Ops installs after he reviews the file | on **his** PC: `ssh-keygen -t ed25519 -f <dir>/dk_production -N ''` and the same for `dk_preview` in a temporary directory, private halves pasted into the two GitHub environment secrets by him and then deleted from disk (or kept only in his password manager); the public halves go to Release/Ops. Install `ops/deploy/deploy-receive.sh` as `/usr/local/sbin/deploy-receive` (`root:root`, `755`) after he has read it. `authorized_keys` lines: `command="/usr/local/sbin/deploy-receive production",restrict ssh-ed25519 <PUBLIC-KEY> gh-production` and `...deploy-receive preview",restrict ... gh-preview`. **The agent never generates, sees or stores a private key** | with the private key from his PC: `ssh -i dk_production deploy@host true` -> "command not allowed", no shell; `... 'activate 0000000000000000000000000000000000000000'` -> "release missing"; `ssh -i dk_production -L 9999:localhost:80 ...` and `scp`/`sftp` refused; an `rsync` of a test directory into `<sha>/` works; `rsync x deploy@host:../../etc/` and `.. /preview/..` from the production key fail; the **preview key cannot activate or write production** (and the reverse) | delete the two lines from `authorized_keys` (and remove the wrapper); the keys are then dead |
| C10 first preview deploy | maintainer approves a push | he sets secrets and variables (inventory), then `DEPLOY_ENABLED=true`; the agent pushes `task/020c-smoke` (a one-line change) with approval; the `preview` job runs | the run is green; the unauthenticated preview checks pass; he sees the real build at the preview URL in a browser; `readlink /var/www/preview/current` is the pushed SHA; the production job did not run (branch not `main`) | push a newer commit, or `ssh`-less rollback by `activate` of the previous release through the workflow; unset `DEPLOY_ENABLED` |
| C11 production **dry run** | maintainer starts it, then approves the environment | `workflow_dispatch` on `main`, `ref` = a commit on `main`, `dry_run` = true | the run waits for his approval; after it, the log shows the rsync file list and "dry run: nothing activated"; `readlink /var/www/massimobergi.io/current` is still `releases/initial` and the live site is unchanged (`curl` cmp as in C5); no VAT value in the log (search by pattern, count only) | nothing changed |

`ops/caddy/preview.caddy` (planned content; placeholders only; the real hash is added on the VPS by him, never committed):
```
preview.massimobergi.io {
    encode zstd gzip
    header {
        X-Robots-Tag "noindex, nofollow"
        Strict-Transport-Security "max-age=31536000"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "strict-origin-when-cross-origin"
    }
    @robots path /robots.txt
    handle @robots {
        respond <<TXT
            User-agent: *
            Disallow: /

            TXT 200
    }
    handle {
        basic_auth {
            preview <BCRYPT_HASH>
        }
        root * /var/www/preview/current
        file_server
    }
}
```
(The heredoc and the exact body, including the final newline, were confirmed by the byte-for-byte `cmp` in C8: the empty line before `TXT 200` is what makes the file end with a newline; if the installed Caddy lacks heredocs, use a quoted string and re-test.)

`ops/deploy/deploy-receive.sh` (planned content, Bash, `set -euo pipefail`): `$1` selects the base (`production` -> `/var/www/massimobergi.io`, `preview` -> `/var/www/preview`, anything else exits 1). It reads `SSH_ORIGINAL_COMMAND`. A command starting `rsync --server ` is passed to `exec /usr/bin/rrsync -wo "$BASE/releases"` (write-only, confined to `releases/`). The command `activate <40-hex SHA>` (regular expression `^activate [0-9a-f]{40}$`, nothing else) requires `$BASE/releases/$SHA/index.html`, reads the current target as `previous`, runs `ln -sfn "releases/$SHA" "$BASE/current.new" && mv -T "$BASE/current.new" "$BASE/current"`, prints `previous=<name or none>` and prunes only 40-hex release directories beyond the newest five, never the current or the previous one (the `initial` directory is never pruned). Anything else prints "command not allowed" to stderr, logs the attempt without the command text to `logger`, and exits 1. No `sudo`, no network, no `eval`.

### Acceptance criteria 020c (C)
- **C-A** Every step of the table has an entry in the Approvals log with date before it was run, the verify output pasted (no IP, key, hash, password or VAT value), and the rollback tested or explicitly marked untestable with the reason.
- **C-B** `sudo caddy validate --config /etc/caddy/Caddyfile` passes before every reload; the previous Caddyfile copy exists before the first edit; after C5 and C8 `curl -sI https://massimobergi.io/` still returns 200 and `www` redirects to the apex.
- **C-C** The preview is **not** indexable: unauthenticated `/` is 401 with `X-Robots-Tag: noindex, nofollow`; `/robots.txt` is the exact disallow-all body even after a deploy (check again after C10: the deploy did not overwrite it); the public site and `sitemap.xml` contain no link to `preview.` (`grep -rn 'preview\.massimobergi' site/dist` prints nothing).
- **C-D** The deploy key can do nothing else: the forbidden-action tests of C9 are all pasted with their refusals; `sudo -l -U deploy` shows no sudo rights; `ls -l /home/deploy/.ssh/authorized_keys` is root-owned.
- **C-E** `ufw status` unchanged (22/80/443 only); no new open port; `fail2ban` still active.
- **C-F** DNS: only the `A` record for `preview` was added (his statement plus `dig`); no `AAAA`, `MX`, `TXT` change.
- **C-G** The dry run (C11) shows the file list of the six pages, both languages, `sitemap.xml`, `robots.txt`, `llms.txt`, the icons and `og-image.png`, and activates nothing.
- **C-H** Rollback of the pipeline on the server is proven once on the preview: deploy commit A, then commit B, then `activate A` through the workflow or by `workflow_dispatch`; `readlink` shows A again and the preview serves A (AD-007: rollback = redeploy a previous commit).
- **C-I** Standing: nothing private in the Reports (`bash ops/check-private-data.sh --tracked` after the Reports are written); no price, no forbidden title (the site is unchanged); the checks of `docs/testing.md` pass on the published preview build (`npm run check:all` in CI) and the live checks list R-005 D is satisfied for preview (production only at publish).

## Secrets and variables inventory (5)
| Name | Kind | Lives in | Notes |
|---|---|---|---|
| `DEPLOY_SSH_KEY` (environment `production`) | secret | GitHub environment secret; optional second copy in his password manager | private half of `dk_production`; rotation: new pair, replace the line in `authorized_keys`, update the secret, delete the old line |
| `DEPLOY_SSH_KEY` (environment `preview`) | secret | GitHub environment secret | separate pair `dk_preview`; same name, different environment |
| `PUBLIC_VAT_NUMBER` | secret | environment `production` only (a secret so that it is masked in logs; not in `preview`) | 11 digits; also his own `site/.env` on his PC for local builds (git-ignored, mode 600) |
| `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KNOWN_HOSTS`, `DEPLOY_BASE_URL` | variables | per environment | host key lines come from his own `ssh-keyscan`, **compared by him with the fingerprint printed on the VPS** (`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`); the workflow never scans the host at run time |
| `DEPLOY_ENABLED` | variable | repository | `true` only after every secret exists (G10); unset = all deploy jobs skipped |
| basic-auth password | secret | his password manager only | the bcrypt **hash** exists only in the live Caddyfile on the VPS, not in the repository and not in GitHub |
| GitHub push key (J1) | secret | his PC `~/.ssh/` mode 600; public half on GitHub | different from the VPS deploy keys |
| Gmail app password, Umami and database secrets | secrets | VPS root-readable files (D-029, AD-004) | not part of 020; follow-ups 021 to 023 |

**Never in the repository, a task file, a report, a log or the chat:** any value of the above, the real VAT number, PEC, phone, street address, the LinkedIn export, `build/facts.md`, the VPS IP, a `known_hosts` line, a bcrypt hash, a token, a private key. The real Caddyfile and `authorized_keys` live on the VPS.

**Leak-response note.** (1) Stop: no more pushes, no more workflow runs. (2) Not yet pushed (the commit exists only locally): amend or reset the local history, rerun the scan, continue; the first push is where this is cheap. (3) Pushed: treat the value as exposed. A **key or token**: revoke first (delete the line in `authorized_keys`, delete or replace the GitHub secret, delete the push key); a **non-rotatable value** (VAT, PEC, phone, address): the exposure is to people with read access to the private repository, today only him; he decides whether to purge history (`git filter-repo` plus a force-push, which needs his explicit approval, and deleting the workflow runs, caches and artifacts that may hold it; GitHub may still cache views, so ask GitHub support to purge if needed). (4) A secret printed in a log: delete the run, rotate the secret. (5) Record what leaked and when in the task **without** the value; the Reviewer confirms the purge with `git log --all -S'<fragment>'` run by him (the agent is not given the value).

## Risks (6)
| Risk | Mitigation | Check |
|---|---|---|
| A private file staged by accident | `.gitignore`, explicit file lists, `ops/check-private-data.sh` before commit and in CI, his optional denylist | A2 to A8, A6 plants |
| Force-push or history rewrite on `main` | ruleset blocks force pushes and deletion; agents never push to `main` or force | J2 step 2; no `--force` in any command list |
| Deploy key too broad | forced command, `restrict`, root-owned `authorized_keys`, two keys, each with one base, `rrsync -wo` confined to `releases/` | C9 refusal tests, C-D |
| `production` environment misconfigured and auto-deploying | create environments first; required reviewer set; branch limit `main`; `DEPLOY_ENABLED` unset until the end; dry run first | G6, G10, C11; his screenshot or statement that the reviewer is set |
| Plan without environment protection for private repos | Q3 asked before 020b; fallback P11 | J1 step 2 |
| A task branch edits the workflow to read secrets | production secrets only for `main`; the preview key reaches only `/var/www/preview`; he reviews every change to `.github/` and `ops/` before merge | J2 step 3 |
| DNS timing | record first, wait for `dig`, then Caddy reload; short TTL | C6, C8 |
| Preview `robots.txt` overwritten by the production file | removed from the payload and answered by Caddy; checked after every deploy | B12, C-C |
| VAT number in logs or artifacts | secret (auto-masked) plus `::add-mask::`, never echoed, no `set -x`, no artifact from the production job, counts only | B6, B10 |
| Unpinned or compromised action or `npx` tool | full-SHA pins, exact versions, Dependabot (P19), no secrets in the job that runs `npx` | B3, P8 |
| Runner IPs and fail2ban | key-only login, no password guesses; the deploy user is not exposed to guessing; confirm fail2ban does not ban the runner on a typo | C10 |
| Lockout from an SSH or Caddy change | second session open, `sshd -t`, `caddy validate`, backups first | C1, C2 |
| `check-seo --base` cannot read the preview (basic auth; it also asserts the allow-all robots of `dist/`) | `--base` runs only against production; preview has its own curl checks | P10 |
| Current docs and release-ops describe in-place `rsync --delete` into the web root | after C5 that command would write to the wrong place; docs are updated in the same sub-task (proposal in Reports), the manual path is kept only as a documented emergency route to `releases/` | "Docs to update" |

## Approvals log and ordered gates (7)
Gates run in this order; nothing outward happens before its gate. The orchestrator does not wait for these: 020a runs now; 020b and 020c are `blocked` (D-040) until their gates, and the review session lists them.
| Gate | Question for the maintainer | Needed before | Date, answer |
|---|---|---|---|
| G1 | Identity (Q4), inventory table, `.gitignore`, one first commit | the first commit (020a); provisional if only the table is open; **blocked if the identity is unset** | 2026-11-30: keep the current global identity, no amend; email never printed |
| G2 | Reviews the candidate list and the scan report | J1 push | 2026-11-30: scan report reviewed (`--tracked`, 0 hits); push of `main` approved (see G5) |
| G3 | Creates the private repository (J1 steps 1 to 2); gives owner/name and URL; confirms the plan (Q3) | J1 | 2026-11-30: private repo `bergimax/massimobergi-io` created by the orchestrator via `gh` (approved); Q3 plan not verifiable via API, to be checked by the maintainer before 020b merge |
| G4 | Chooses and sets up push authentication (J1 step 3) | J1 push | 2026-11-30: `gh` over HTTPS (Q5) |
| G5 | "Push `main` now" (explicit) | the first push | 2026-11-30: approved; `main` (9398e5a) pushed, only `main`, no tags, no force. `--tracked` scan before the push: 108 files, 0 hits |
| G6 | Does the J2 settings, environments first | 020b merge | 2026-11-30: recorded from the maintainer's report, done by him: environments `preview` and `production` (required reviewer, Prevent self-review OFF as he is the only reviewer), secrets and variables, `DEPLOY_ENABLED` last. The repository was made public the same day (AD-009) because the free plan has no required reviewers on private repositories |
| G7 | Approves pushing `task/020b-workflows`; reads and merges the pull request personally (workflows and `ops/`) | 020b merge | 2026-11-30: `task/020b-workflows` pushed; PR #1 read and merged by the maintainer |
| G8 | Approves the read-only VPS inspection C0 (or runs it) | 020c | 2026-11-30: C0 read-only inspection approved and done |
| G9 | Approves each of C1 to C9 one by one: (a) backups, (b) deploy user and sshd, (c) directories and initial releases, (d) Caddy root change (P3 confirmation), (e) DNS by him, (f) hash by him, (g) preview block, (h) keys and wrapper | each step | 2026-11-30: C1-C9 approved and done one by one (backups, `deploy` user with forced command, directories and initial releases, Caddy root `<base>/current`, DNS `A` for `preview` by the maintainer, basic-auth hash by the maintainer, preview block, keys and wrapper, `rsync`/`rrsync` installed) |
| G10 | Creates secrets and variables; sets `DEPLOY_ENABLED=true` last | C10 | 2026-11-30: secrets and variables created by the maintainer; `DEPLOY_ENABLED=true` set last |
| G11 | Approves the smoke push `task/020c-smoke` | C10 | 2026-11-30: smoke push `task/020c-smoke` approved (C10) |
| G12 | Starts the production dry run and approves it in the environment | C11 | 2026-11-30: production dry run started and approved in the environment: green, nothing activated |
| G13 | **Not in this task:** the first real publish, in the R-FINAL review session, with the single publish approval | publishing | Not given in this task: the single publish approval stays in R-FINAL |

## Questions the maintainer must answer (one at a time in the review session)
1. **Q1** GitHub account or organisation that will own the repository?
2. **Q2** Repository name (suggested `massimobergi-io`)?
3. **Q3** Which GitHub plan? Environments with required reviewers and rulesets on **private** repositories may need a paid plan: confirm on GitHub's current plan page before 020b (P11).
4. **Q4** Git identity for commits (name, and email or the GitHub `noreply` address) — never invented; needed for 020a.
5. **Q5** Push authentication: repository SSH key (recommended) or `gh auth login`?
6. **Q6** Keep-out choices: `tasks/006-baseline/` ignored (P13), `tasks/` and `.claude/` in the repository (P6), one first commit (P15), `*.pdf`, `*.zip`, `*.csv` ignored.
7. **Q7** Preview from `task/**` branches too (AD-006, recommended) or `main` only (P4)?
8. **Q8** Caddy root becomes `<base>/current` with release directories (P3), or keep the literal web root with in-place `rsync` (not atomic)?
9. **Q9** Deploy user name (`deploy`) and the preview hostname `preview.massimobergi.io` (AD-006 already decided; confirm only).
10. **Q10** Add `engines` to `package.json` as a separate small change (P12), enable Dependabot for actions (P19).

## Conflicts and mismatches found in the existing files
1. `site/package.json` has **no `engines` field** and the project has no `.nvmrc`; the brief said "matching `engines`". The lock file only shows Astro's own `>=22.23.4`. The plan adds `site/.nvmrc` instead (P12).
2. **AD-006** says each reviewed branch goes to the preview; the brief said "preview on push to `main`". The plan follows AD-006 with `main` and `task/**` (P4).
3. **D-001, AD-005, AD-006** name `/var/www/massimobergi.io` and `/var/www/preview` as the served directories. The atomic design (P3) keeps those as base directories but serves `<base>/current`. Not a conflict if he confirms (Q8); otherwise the in-place alternative is used.
4. `docs/deployment.md` (manual rsync with `--delete` into the web root and a tarball backup, rollback by restoring a tarball), `docs/architecture.md` ("served from `/var/www/massimobergi.io`") and `.claude/agents/release-ops.md` ("follow `docs/deployment.md` exactly") will be out of date after C5. They are updated in the sub-task that changes the server (proposal in the 020c Report; the orchestrator applies it). `docs/deployment.md` states that the manual steps apply until the pipeline exists: that remains true until C10 succeeds.
5. **AD-005** forbids agents to touch `.github/` unless the task says so: this task says so for 020b only. `release-ops.md` requires `Approved by maintainer: yes (<date>)` in the task: the header here approves the direction only; the per-step approvals are in the Approvals log.
6. **AD-005** says the deploy user has "no shell": an account with a shell program is still needed for the forced command; the restriction is the forced command plus `restrict` (stated in C2).
7. `check-seo.mjs --base` uses `fetch` (no basic-auth, no header option) and `check:seo` asserts the allow-all `robots.txt` in `dist/`: usable on production only (P10). Node `fetch` rejects URLs with credentials.
8. `site/.gitignore` repeats part of the root rules: harmless, kept.
9. `README.md` "Repository layout" lists only `AGENTS.md`, `CLAUDE.md`, `docs/`, `.claude/agents/`: stale (no `site/`, `tasks/`, `ops/`, `.github/`). Proposed fix in the Reports, not part of the gates.
10. `tasks/QUEUE.md` says the GitHub repository and pipeline are "not started and not queued": the orchestrator adds 020a, 020b and 020c rows (020a ready now; 020b and 020c `blocked` on G6/G8). `AGENTS.md` still says "Build runs on the maintainer's machine" in AD-001 terms: the CI build supersedes it under AD-005; no edit needed, the orchestrator may note it.
11. `tasks/006-baseline/` holds a second `package.json` (see inventory) and `tasks/010-checks-into-repo.md` references scratchpad paths that no clone will have: harmless history, but the scratchpad evidence cannot be rerun from a clone.

## Docs to update (proposal for the orchestrator after APPROVE; the Implementers do not edit `docs/`)
`docs/deployment.md` (pipeline path, release directories, rollback = `workflow_dispatch` redeploy or `activate`, manual route kept as emergency), `docs/architecture.md` (Caddy roots, preview block, deploy user), `docs/testing.md` (add: private-data scan, CI-only steps html-validate/link check/`xmllint`, post-deploy script), `AGENTS.md` (Commands: scan and `check:all` rows; repository map: `.github/`, `ops/`, `tasks/`), `README.md` (layout), `.claude/agents/release-ops.md` (the new publish path), `tasks/QUEUE.md`.

## Out of scope
The first real production publish and its approval (R-FINAL); any page, copy, template, CSS, sitemap, `robots.txt`, `llms.txt` or `dist/` change; the form service, Umami and Uptime Kuma (follow-ups 021 to 023, listed in `tasks/QUEUE.md`); Search Console and Bing DNS records (024); a self-hosted runner; commit hooks; Docker; changing `package.json` or the lock (except as the separate approved change in Q10); firewall changes; a professional mailbox; GitHub issues or projects (AD-002: tasks stay files); making the repository public (done later, AD-009, by the maintainer's decision).

## Reports
(Filled by later agents. Each entry: role, date, what was checked, with which command, result. No private value, IP, key, hash or token in any entry.)

### 020a — local git and ignore
Status 020a: **review** (the Implementer finished; the parent task keeps `planned` until the other parts run).
- Implementer (2026-11-30, Sonnet 5.5). Scratchpad `S` = the session scratchpad, outside the repository. Nothing outward was run: no remote, no push, no `gh`, no hook, no global or `~/.ssh` change; the VPS, `site/` sources, `docs/`, `specs.md`, `AGENTS.md`, `.claude/`, `build/facts.md` untouched (files only staged).
  - **Files written:** `.gitignore` (rewritten; the previous 250-byte file is kept in `S/gitignore.before`), `ops/check-private-data.sh`, `ops/private-data-allowlist.txt` (comments only: no entry was needed), this task file; `.git/` created (`git init -b main`).
  - **A1:** `git --version` = 2.47.3 (>= 2.28). Identity: name and email **set (global)**, nothing set locally; no value pasted, none changed. Extra count-only check: the configured email also appears in 3 tracked files, all of them the public site email (`site/src/content/site.ts`, `site/public/llms.txt`, `tasks/003-privacy-page-it.md`); it is a normal address, not a `noreply` one (see "Maintainer decisions" below).
  - **A2:** after `git init`, `git check-ignore -v` printed one matching rule for each of the 18 names (`Profile.pdf`, the LinkedIn zip, `build/facts.md`, `.env`, `site/.env`, `site/.env.production`, `key.pem`, `id_ed25519`, `x.zip`, `data.csv`, `notes.pdf`, `site/node_modules/x`, `site/dist/index.html`, `site/.astro/dev.log`, `.claude/settings.local.json`, `tasks/006-baseline/package.json`, `scratch/a.txt`, `.vscode/settings.json`); a loop of `git check-ignore -q` printed "ignored" for all 18, none missing. `site/package.json`, `site/package-lock.json`, `site/src/pages/index.astro` and `tasks/020-github-repo-pipeline.md` print nothing (not ignored). `.env.example`: `-v` prints the negation rule `!.env.example` (which is how git reports it) and `git check-ignore -q .env.example` exits 1 = not ignored.
  - **A3:** `git status --short --ignored | grep '^!!'` listed exactly: `Basic_LinkedInDataExport_11-29-2026.zip.zip`, `Profile.pdf`, `build/`, `site/.astro/`, `site/dist/`, `site/node_modules/`, `tasks/006-baseline/`.
  - **A4 (candidates, `git ls-files --others --exclude-standard`): 107 paths**, by directory: root files 5 (`AGENTS.md`, `CLAUDE.md`, `README.md`, `specs.md`, `.gitignore`), `.claude/agents` 8, `docs` 6, `ops` 1, `site` 57 (6 top level files `astro.config.mjs`, `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `vat.mjs`; `public` 7; `scripts` 4 + `scripts/lib` 1; `src` 39: components 17, content 3 + `en` 5 + `it` 5, layouts 1, pages 7, styles 1), `tasks` 30 (20 numbered task files, 8 `R-*` review files, `QUEUE.md`, `.gitkeep`). The A4 `grep -iE` printed nothing. Every path is a "yes" row of the inventory; nothing was excluded and nothing beyond the inventory included, except that the **reviewed list has 108 paths: the candidates plus `ops/private-data-allowlist.txt`**, created after the candidate list (inventory row `ops/`). The Reviewer signs the list (`S/reviewed-list.txt`, 108 lines, sorted).
  - **A5:** `bash ops/check-private-data.sh --files S/reviewed-list.txt` exit 0, last line `private-data scan: 108 files, 0 forbidden names, 0 pattern hits (0 allow-listed)`. The first run (before the allow-list file existed and with a looser `$apr1$` rule) had **one** hit, `tasks/020-github-repo-pipeline.md:80: htpasswd-entry`, the pattern quoted in prose; it was fixed by making the rule require the real hash shape (salt and 22-character digest), not by an allow-list entry. The allow-list is empty (so it weakens nothing). The scan skips four obviously fake 11-digit values (all-zero, `1234567890` + `1`, all-nine, `00000000039`), built at run time so that the script holds no 11-digit literal; they occur only in `tasks/003`, `006`, `008`, `010`, `020` (test values in criteria and reports; 4 + 1 + 4 + 1 tokens by value). **The scan cannot know the real VAT, PEC, phone or address:** it only knows shapes; the maintainer's A9 denylist check (his own file) covers the real values. I did not add a generic e-mail rule (not in the task; the one public address would need an allow-list entry and any other e-mail is caught by hand in review).
  - **A6 (plants, scratch clone `S/plant-clone-1`, script `S/plant-test.sh`, secrets built with `printf` at test time):** control `--tracked` on the clean clone exit 0. Exit 1 and the rule name only: `Profile.pdf` and `build/facts.md` force-added (`forbidden-name`), `.env` and `key.pem` (`forbidden-name`), 36-character `ghp_` token (`github-token`), PEM header (`private-key-header`), unlisted 11-digit number (`eleven-digits`), an international-prefix mobile-shaped fake number (`phone-intl`, `phone-mobile`), `@pec` address (`pec-address`), bcrypt shape (`bcrypt-hash`); extra plants also caught: `github_pat_` (`github-token`), `AKIA` key id (`aws-key-id`), `PUBLIC_VAT_NUMBER=` plus digits (`vat-env`, `eleven-digits`), IBAN shape (`iban`), tax-code shape (`tax-code`), `$apr1$` entry (`htpasswd-entry`). For every plant `... 2>&1 | grep -cF <planted text>` printed 0 (including `ghp_`). The scan also caught a literal fake phone in this very report while it was being written (line reworded, scan then exit 0). A negative control with only fake values (`PUBLIC_VAT_NUMBER=` + the fake value, all-zero, all-nine) exits 0.
  - **A7 commands run** (no `-A`, `.`, `-u` or `-a`): `git init -b main`; `git add --pathspec-from-file=S/reviewed-list.txt`; `git commit -q -F -` (message from a here-document; first commit); later `git add -- tasks/020-github-repo-pipeline.md` and `git commit --amend --no-edit` once, to add this report to the same single commit (still local). Before the commit: `git diff --cached --name-only | sort | diff - reviewed-list.txt` printed nothing; `git status --short | grep -v '^A '` printed nothing; `--staged` scan exit 0 with the line above.
  - **A8:** `git ls-files | grep -iE '(^|/)(Profile\.pdf|Basic_LinkedIn|build/|\.env|node_modules/|dist/|\.astro/)|\.(pem|key|zip|pdf|csv)$'` prints nothing; `bash ops/check-private-data.sh --tracked` exit 0; `git ls-files | wc -l` = 108 = reviewed list. Five largest tracked files: `site/package-lock.json` (198252 B), `tasks/008-english-privacy.md` (96001), `tasks/007-english-formazione.md` (90388), `tasks/010-checks-into-repo.md` (86869), `tasks/003-privacy-page-it.md` (81397); `site/public/og-image.png` is 31408 B, so no surprise binary (the task predicted the PNG in the top five; the long task files are larger). `git grep` for `+39|0039|@pec|11-digit` over the tracked non-task, non-ops files finds only the pattern text in `site/scripts/check-seo.mjs:234` (an existing check, no value); in `tasks/` only the fake values above.
  - **A10:** branch `main`; `git log --oneline | wc -l` = 1; the last non-empty line of the message is `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; the author is the configured identity (not printed here); `git status --short` empty; `git remote -v` empty; `ls .git/hooks | grep -v '\.sample$'` empty. The commit message holds no secret.
  - **A11:** fresh `git clone` of the repository path into `S/clone-a11` (no remote), `cd site && npm ci --ignore-scripts --offline` (npm cache, no network needed; 0 vulnerabilities) exit 0, `env -u PUBLIC_VAT_NUMBER npm run build` exit 0 (6 pages), `npm run check:all` exit 0 (astro check, check:seo 16 groups, check:hreflang 3 pairs OK, check:parity 0 differences, check:keyfacts 21/21). `--ignore-scripts` did not break anything (P17: keep). The sha256 list of the clone's `dist/` (14 files) equals the working copy's `site/dist/` list: **identical byte for byte**. The clone contains no `Profile.pdf`, no `build/`, no zip. The content greps of `docs/testing.md` (title, price, placeholder) print nothing on the clone's `dist/` and `xmllint --noout dist/sitemap.xml` passes. Not run here (CI-only, 020b): html-validate and the link check.
  - **A12:** sha256 of `site/src`, `site/public`, `site/scripts` and the five root files (55 files) before and after: identical; `site/dist/` 14 files: identical; modification times of all 69 files: identical.
  - **A13:** `grep -nE '\+39|tel:|@pec|\b[0-9]{11}\b|\bvia [A-Z]'` on the new files shows only `ops/check-private-data.sh:104` (the pattern text `tel:[ +0-9]`); the grep for forbidden title, price, placeholder words prints nothing. Hreflang `it`/`en`/`x-default` pass (A11).
  - **A14 rollback, tried in a scratch clone (`S/rollback-copy`):** `rm -rf .git`, then `cp -p S/gitignore.before .gitignore`: the working files and the 55 site source hashes are identical to before, `.gitignore` is the previous 250-byte file. Note: `ops/` (two new files) stays on disk after that and can be deleted by hand if the whole of 020a is to be undone. Not run for real; asked first.
  - **Deviations and facts to know:** (1) the scan rules are stricter shapes than the bare prefixes in the task (`ghp_` and kin need 20+ characters; `+39`/`0039` need a digit after; `tel:` needs a digit or `+`; `$apr1$` needs the full hash shape) so that the quoted pattern text in task files does not hit, and I added `phone-mobile`, `phone-tel-link`, `aws-key-id` and `slack-token`; none of this lets a real value through. (2) No allow-list entries. (3) `site/.gitignore` has `.env.*` without a `!.env.example` line, so `site/.env.example` would still be ignored (the root file allows only `/.env.example`); unchanged, harmless today. (4) `ops/check-private-data.sh` is mode 100644 (run with `bash ...` as the task and CI do). (5) `shellcheck` is not installed here; `bash -n` passes. (6) The commit was amended once to carry this report, so the final hash differs from the one in the first run; no hash is recorded here on purpose.
  - **Maintainer decisions:** (a) P14 identity: the commit author email is the configured global one, which is also the public address of the site; if he prefers his GitHub `noreply` address in history, say so **before the first push** (a local `git commit --amend --reset-author` with a changed local config is cheap now, impossible later without a force-push). (b) Confirm the reviewed list and the ignored private items (G1/G2). (c) Whether `site/.gitignore` should also gain `!.env.example` (cosmetic).
  - **git log summary of the final commit** (no author, no hash; produced after the last amend):
```
Import the site, docs and task history
108 files changed, 16307 insertions(+)   (57 site, 30 tasks, 8 .claude, 6 docs, 5 root files, 2 ops)
.gitignore 51, ops/check-private-data.sh 185, ops/private-data-allowlist.txt 3, tasks/020-github-repo-pipeline.md 611 (insertions)
last line of the message: Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
one commit on main; git remote -v empty; no hooks; git status --short empty
```
- Tester:
- Reviewer:
- Release-Ops:

### J1/J2 — GitHub repository and settings (maintainer steps; the agent records only what he states)
- Implementer:
- Tester:
- Reviewer:
- Release-Ops:

### 020b — workflows
- Implementer (2026-11-30, Sonnet 5.5, branch `task/020b-workflows`; scratch clone `c20b` in the session scratchpad, outside the repository). Nothing outward: no push, no remote, no secrets, no VPS; `site/src`, `site/public`, `docs/`, `specs.md`, `AGENTS.md` untouched; `site/dist/` of the working copy untouched. Status 020b: **review** (B16 needs the maintainer after the push).
  - **Files (commit 1, explicit list):** `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `.github/dependabot.yml`, `ops/deploy/deploy-receive.sh`, `ops/deploy/post-deploy-checks.sh`, `ops/caddy/preview.caddy`, `site/.nvmrc` (`22.23.5`), `site/.htmlvalidate.json`, this file. **Commit 2 (separate, Q10):** `site/package.json` only, `"engines": {"node": "22.23.5"}`.
  - **Action pins** (resolved with `git ls-remote https://github.com/<r>.git refs/tags/<tag>` and `gh api repos/<r>/commits/<tag> --jq .sha`, both agree; lightweight tags, so nothing to dereference; latest releases from `gh api repos/<r>/releases/latest`): checkout v7.0.1 `3d3c42e5...`, setup-node v7.1.0 `949feb24...` (its `action.yml` has `package-manager-cache`), upload-artifact v7.0.2 `cf430e03...`, download-artifact v8.0.2 `90008278...` (full 40-hex SHAs are in the files).
  - **B1:** `site/.nvmrc` = `22.23.5`, `node -v` = `v22.23.5`; the only `site/` additions are `.nvmrc` and `.htmlvalidate.json` (the optional file the task allows); `package-lock.json` untouched; `package.json` only in commit 2 (Q10).
  - **B2:** `.yml` files parsed with the `yaml` package of `site/node_modules` (no errors, no warnings). `actionlint` is not installed and running its Docker image was refused by the permission layer, so **not linted with actionlint** (open point: run it or let the first CI run be the check). `bash -n` ok on all three `ops/*.sh`; `shellcheck` (stable, via Docker) on `deploy-receive.sh` and `post-deploy-checks.sh`: clean after switching `tr 'A-Z'` to POSIX classes; `check-private-data.sh` only has the two existing SC2016 infos (single-quoted patterns, intended).
  - **B3:** the `uses:` grep prints nothing; every pin is `@<40-hex> # v<semver>`, the only other `uses:` is `./.github/workflows/ci.yml`.
  - **B4:** top-level `permissions: contents: read` in both workflows, no `write`; no `pull_request_target`/`workflow_run`; `grep -c 'secrets\.' ci.yml` = 0; the three `secrets.` in `deploy.yml` are in `preview` (1) and `production` (2), both with `environment:`.
  - **B5:** `environment: preview` once, `environment: production` once; both deploy jobs have `vars.DEPLOY_ENABLED == 'true'` in `if`; `timeout-minutes` on all three jobs; `concurrency` on ci, preview, production; production runs `git merge-base --is-ancestor HEAD origin/main` after a `fetch-depth: 0` checkout.
  - **B6:** the leak grep prints nothing. `PUBLIC_VAT_NUMBER` appears in `deploy.yml` only in the production build step (env, the empty-check and the mask line, which uses `printf`, not `echo`, so the B6 regex stays clean); in `ci.yml` only the step name and `test -z` (the CI build must have it unset). No `upload-artifact` in `deploy.yml`. The key is written after the last `npm` step and removed by `if: always()` steps (preview: before the curl checks).
  - **B7:** all three `rsync` targets are `...:$SHA/` or `...:$GITHUB_SHA/`; `--delete` only on them; preview removes `dist/robots.txt`.
  - **B8** (scratch clone, `npm ci --ignore-scripts`, `env -u PUBLIC_VAT_NUMBER`): scan, `node -v` = `.nvmrc`, build, `check:all`, three content greps, `xmllint --noout dist/sitemap.xml`, `html-validate@11.24.0 'dist/**/*.html'` and `linkinator@8.1.0 dist --recurse --check-fragments ...` all exit 0 (a local mirror script runs every step). `html-validate` needs a config or it checks nothing, so `site/.htmlvalidate.json` = `html-validate:recommended` plus `heading-level` with `allowMultipleH1: false` and `minInitialRank: h1`. Tool versions: html-validate 11.24.0 (needs Node `^22.22 || >=24.8`, ok), linkinator 8.1.0, xmllint libxml 21309 here; whether the `ubuntu-24.04` image has `xmllint` is not knowable offline: the step installs `libxml2-utils` by `apt-get` if it is missing. The versions are the latest at writing: the Tester's versions were not recorded in the task files.
  - **Fix to the plan (linkinator):** the planned `--skip '^https?://'` also skips the local `http://localhost` pages linkinator serves, so it scanned 0 links and exit 0 (a vacuous pass). Now `--skip '^https?://(?!(localhost|127\.0\.0\.1)[:/])'`: scans 10 links, external ones skipped.
  - **B9** (planted in the scratch `dist/`): broken internal link, linkinator rc=1; broken `#anchor`, linkinator rc=1; `<h1>` removed from one page: `check:parity` rc=1 and html-validate rc=1 with the config above (the plain recommended config and `check:seo` both pass, so the heading rule was added); "Ingegnere": grep step exit 1; a price (`€ 50`): grep step exit 1; hreflang `en` alternate removed: `check:hreflang` rc=1. Each restored from a copy afterwards.
  - **B10:** `PUBLIC_VAT_NUMBER=12345678901 npm run build && npm run check:all` rc=0 and 6 pages carry an 11-digit number; unset: build rc=0 and 0 pages (the guard step `test -n` and the count `= 6` refuse); 10 digits: build rc=1 "is set but is not exactly 11 digits: fix or unset it". The fake value occurs in the scratch clone only in two existing task files (`tasks/006-astro-7.md`, `tasks/020-...`); never in a new file.
  - **B11** (scratch copy of `deploy-receive.sh`, the two bases and `rrsync` substituted): refused with exit 1 and unchanged state: non-hex, 6-char hex, extra argument, newline-injected second line, `ls /`, empty command, `bash -c id`, `activate <hex>; id`, unknown target, no argument, two arguments (all "command not allowed"); missing release -> "release missing". `rsync --server ...` reaches `rrsync -wo <base>/releases` (stubbed). `activate initial`, then two hex releases: `readlink current` moved each time, `previous=` printed. Prune with 11 releases: kept the newest five by activation time plus the current and previous; removed older 40-hex dirs; `initial` and a non-hex `notes-keep` directory kept. The live `rsync --server` path is for 020c.
  - **B12:** `deploy.yml:45-46` removes `robots.txt` from the payload; `preview.caddy` answers `/robots.txt` itself; `post-deploy-checks.sh --preview` compares the exact body with `cmp`.
  - **post-deploy-checks.sh test** (local Python emulator of the two hosts plus a `curl` shim in the scratchpad; not the live site): production, all checks `ok` and exit 0; a wrong `llms.txt` type exits 1; an `X-Robots-Tag` on `/` exits 1; preview exits 0, a wrong robots body exits 1. Not tested against a real Caddy (020c). Fix round 1: `post-deploy-checks.sh --production` now checks "no X-Robots-Tag" on every fetched URL (pages, sitemap, robots, llms, other files) and that `/robots.txt` is `text/plain*`; emulator re-run: good exit 0, X-Robots-Tag on robots.txt exit 1, wrong robots type exit 1; the strict preview robots newline check stays (verified live in 020c C8).
  - **B14:** `check-private-data.sh --tracked` on the branch exit 0 (before the commit, 108 tracked files); the A13 greps on the new files hit only the content-grep commands of `ci.yml` (pattern text), no value; site pages unchanged (`dist/` rebuilt in the scratch, `check:hreflang` 3 pairs ok). No IP, host, VAT or secret in any file.
  - **B15:** revert the merge (`git revert -m 1 <merge>`) or delete the branch before merge; with `DEPLOY_ENABLED` unset both deploy jobs are skipped.
  - **Deviations from the plan YAML (all deliberate):** (1) `activate` also accepts `initial` (regex `^activate ([0-9a-f]{40}|initial)$`), otherwise the P9 switch back to the hand-made first release is refused; B11 still holds for every non-hex and 40-hex-or-`initial` only. (2) The preview job checks out the repository (no npm) so that `post-deploy-checks.sh` exists; the key is removed before the curl checks. (3) The `ref` input of `ci.yml` is validated as a 40-hex SHA. (4) `defaults.run.shell: bash` in `ci.yml` too (pipefail); `apt-get update` before the `libxml2-utils` fallback; the production count line has `|| true` so the real test is `test "$n" = 6`. (5) Step order in `activate`: `touch` the release (so pruning orders by last activation, not by build time), an `flock` per base, and an `activated=` line after `previous=`. (6) Maintainer-facing: with a reusable-workflow call the status check from `deploy.yml` is named `ci / check`, while the `pull_request` run of `ci.yml` is named `check`: in the ruleset (J2 step 2) select the check from the list GitHub offers after the first run; the plan's `ci / check` text may not match.
  - **Q10 `engines` (commit 2):** scratch test: with `"engines": {"node": "22.23.5"}` added, `npm ci --ignore-scripts` exit 0 and the build passes, so the lock is **not required** to change; but `npm install --package-lock-only` would add the `engines` block to the root entry of `package-lock.json` (3 lines), so the lock would drift on the maintainer's next `npm install`. I did not touch the lock (task rule: stop if it must change): the orchestrator or maintainer decides whether to include that lock change.
  - **Open points:** actionlint not run (see B2); Q3 plan check and the ruleset check name; `DEPLOY_BASE_URL`, `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KNOWN_HOSTS` are variables per environment (inventory); the dry-run `rsync -n` into a not-yet-existing release directory behaves as rsync does with the real `rrsync` only in 020c; B13 SEO review and B16 pending.
- Tester (2026-11-30): PASS, no P1/P2; B1-B8, B11, B12, B14, B15 verified independently; 4 P3 notes (branch-gated preview key, Node version in four places, Caddy robots heredoc newline to verify live in 020c, check name `check` vs `ci / check`). actionlint/shellcheck not available.
- SEO (B13, 2026-11-30): no P1. P2 (X-Robots-Tag check on every production URL, robots.txt content type) fixed in 6da0119; P2 (preview robots trailing newline) deferred to 020c C8; P3 notes only.
- Reviewer (2026-11-30): APPROVE, no blocking items. Maintainer items: read deploy.yml and deploy-receive.sh in the PR; J2 checklist (environments first, branch limits, secrets/variables, ruleset, DEPLOY_ENABLED last); Q3 plan check; pick ruleset check name from GitHub list; decide on lock drift from `engines`; B16 after push.
- Release-Ops:

### 020c — VPS, Caddy, DNS, preview
- Release-Ops / maintainer (2026-11-30), steps C0-C11 on the server, each approved before it ran (log above). No IP, hash, key or password is recorded here.
  - **Server:** user `deploy` (no sudo, no interactive use: forced command and `restrict` in a root-owned `authorized_keys`); `/usr/local/sbin/deploy-receive` installed from `ops/deploy/deploy-receive.sh`; `rsync` and `rrsync` installed; release directories under `/var/www/massimobergi.io` and `/var/www/preview` with symlink `current`; Caddy root of production changed to `<base>/current`; block `preview.massimobergi.io` loaded with basic auth; DNS `A` for `preview` added by the maintainer. `ufw` unchanged.
  - **Preview checks (verified live):** `/robots.txt` is the disallow-all body and ends with a newline, compared byte for byte (hence the empty line before `TXT 200` in `ops/caddy/preview.caddy`, fixed in 020d; the SEO P2 deferred from 020b is closed). The unauthenticated 401, the `noindex` header and the production 200 after the Caddy change are covered by `post-deploy-checks.sh` and the maintainer's report; exact outputs were not pasted into this file.
  - **C10 smoke:** push of `task/020c-smoke` ran CI and the `preview` job green (the job's own preview checks include the robots body).
  - **C-H rollback on the preview:** commit A deployed, then commit B pushed; redeploying A through the workflow switched `current` back (per the maintainer's report). Rollback = redeploy of a previous commit (AD-007).
  - **C11 dry run:** `workflow_dispatch` on `main`, `dry_run` true, approved in the `production` environment: green, file list shown, "dry run: nothing activated", production still the placeholder. No real publish was made.
- Tester: covered by the preview checks above and by the green CI and `post-deploy-checks.sh --preview` runs.
- Reviewer: 020d review below.

### 020d — close-out (this branch `task/020d-closeout`)
- Changes: `ops/caddy/preview.caddy` aligned to the server; AD-009 added to `specs.md` (public repository, Prevent self-review OFF); `docs/deployment.md`, `docs/architecture.md`, `docs/testing.md`, `AGENTS.md`, `README.md` brought to the real state; this file and `tasks/QUEUE.md` closed; follow-ups 021-024 listed (not started). Not touched: `.claude/agents/release-ops.md` (its publish path still describes the manual route: follow-up for the maintainer or a small task), site, workflows, server, GitHub settings.
- Checks (2026-11-30): `bash ops/check-private-data.sh --tracked` 116 files, 0 hits; `cd site && npm run build && npm run check:all` rc 0 (21/21 key facts); grep of the added lines for IPs, bcrypt hashes, SSH keys, 11-digit numbers: none. Tester and Reviewer roles were done inline by the orchestrator in this docs-only change (no copy, schema or site files touched, so no SEO/GEO); the maintainer reads the PR.

## Maintainer answers (chat 2026-11-30)
- "ok iniziamo": start the infrastructure with the GitHub repository and pipeline (AD-005).
- Repository content (Q6): `tasks/` INSIDE the repository; `tasks/006-baseline/` outside; every `*.pdf`, `*.zip`, `*.csv` ignored. Always inside: `site/`, `docs/`, `specs.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `.claude/agents/`. Always outside: LinkedIn export, `Profile.pdf`, `build/`, `.env*`, keys, credentials.
- Facts found by the orchestrator: `gh` 2.106 is installed and logged in to the GitHub account `bergimax` (HTTPS git protocol); a global git identity is already configured (name "Bergi massimo", email set: do not print it, do not change it); git 2.47.3; the project has no `.git` and a minimal `.gitignore` (private files, `.claude/settings.local.json`, Astro output); `~/.ssh` holds keys of other projects: never touched.
- Still open for 020b/020c: repository name (suggested `massimobergi-io`), GitHub plan (Q3), push authentication choice (gh over HTTPS is available), Q7 (preview from `task/**` branches), Q8 (release directories and `current` symlink), Q10 (`engines`, Dependabot).
- Part 020a is authorised now (local only: no remote, no push, no repository creation).
- Chat 2026-11-30 (decisions recorded by the orchestrator): G1 keep global identity, no amend. G3/Q1-Q2 private repo `bergimax/massimobergi-io`. G4/Q5 `gh` over HTTPS. G5 first push of `main` only. Q7 preview also from `task/**`; Q8 Caddy on `<base>/current` with atomic releases; Q10 `engines` in `package.json` as a small separate change, plus Dependabot for actions. 020b may start on local branch `task/020b-workflows`; the maintainer merges the PR himself. NOT approved: J2 (GitHub settings), anything on the VPS, DNS, firewall, SSH, secrets, Caddy, publishing: 020c and those steps stay `blocked` (D-040).
- Q3 (plan): `gh api user` does not expose the plan (`plan: null`); the orchestrator cannot verify it. The maintainer must check on GitHub (Settings -> Billing, and whether Rulesets/Environments with required reviewers are offered for this private repo) before the 020b merge (P11).
