# Working process

Every change travels the same path: **task → change → checks → SEO/GEO review → review → deferred approval → publish**.
Tasks are kept in order in `tasks/QUEUE.md`. What needs the maintainer never stops the queue:
it becomes a `review` task, work continues on the recommended option marked `provisional`, and
all review tasks are put to the maintainer together at the end, one question at a time.

1. **Specify.** Work starts from a written task with acceptance criteria. Facts and copy
   come from the facts sheet ([seo-geo.md](seo-geo.md)); the task names the sections or pages it
   touches.
2. **Change.** Edit the site files; keep each change small and reviewable.
3. **Check.** Run the checks in [testing.md](testing.md) and preview the pages locally in both
   languages.
4. **Report.** Describe what changed and tick each acceptance criterion.
5. **SEO and GEO review** (only if the change touches copy, templates, metadata, structured
   data, URLs, `robots.txt`, `sitemap.xml` or `llms.txt`). The SEO expert reviews first,
   then the GEO expert, following [seo-geo.md](seo-geo.md); P1 findings must be fixed before
   review, P2/P3 become tasks labelled `seo` / `geo`.
6. **Review.** The reviewer agent (or the maintainer) checks the change against the acceptance
   criteria and the hard rules in [AGENTS.md](../AGENTS.md).
7. **Approve (deferred).** The maintainer approves public copy, open decisions and the publish
   in a **review session** after the queue has run, not at each step: the pipeline records
   each item as a `review` task and continues with the next task (specs.md D-040). Nothing is
   published before that session.
8. **Publish.** Follow [deployment.md](deployment.md) (backup, copy, smoke-check).
9. **Operate.** Monthly: SEO audit of the live site and the GEO prompt test (`docs/geo-log.md`);
   renew nothing by hand (HTTPS renews automatically), keep the VPS updated.

## Definition of done

- Acceptance criteria are met and checked off
- Checks in [testing.md](testing.md) pass
- No private data or secrets in the files
- Public copy matches the facts sheet (only Confermato, public values; no prices;
  never "Ingegnere")
- For content/markup changes: SEO and GEO review done, no open P1 finding
- Docs updated if structure, hosting or process changed
- Published and smoke-checked (status 200, `www` redirect, both languages)

## Commit style

Short imperative subject, body explains *why*. Agent commits end with a
`Co-Authored-By` line naming the model.
