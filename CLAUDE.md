# harpguru

## Where to start

The AWS pathway, issue #178, is this repo's current work. Read
[roadmap-planning/roadmap.md](roadmap-planning/roadmap.md) end to end, starting with "How to
use this document", whose working rules hold for every change here; then its "After Phase B:
the order, settled 2026-11-29", which says what comes next and how to begin it. The findings
doc, [roadmap-planning/aws-pathway-findings.md](roadmap-planning/aws-pathway-findings.md),
holds the verified facts and the dated record of what was built. Releasing works as
[docs/release-pipeline.md](docs/release-pipeline.md) describes, with the `/cut-release` skill.

**No AI attribution in commits or PRs**, even where a tool suggests a `Co-Authored-By` line or
a "Generated with" footer: the owner's rule wins.

## Learning companion

**[docs/learning/README.md](docs/learning/README.md)** is the owner's tutor prompt, and its
only list of sources. **A PR that changes, moves or deletes a file listed there** bumps the
`?v=` cache stamp on every raw URL in it to the current UTC time
(`date -u +%Y-%m-%dT%H%MZ`), fixes any moved or deleted path, and tells the owner the new
opening URL, which works once the PR is merged. The tutor's fetch tool caches by URL, so
without the bump it keeps teaching the old copy. Changing the topics is a refresh: use the
`refresh-learning` skill.
