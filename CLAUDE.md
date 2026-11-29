# harpguru

## Learning companion

**[docs/learning/README.md](docs/learning/README.md)** is the owner's tutor prompt, and its
only list of sources. **A PR that changes, moves or deletes a file listed there** bumps the
`?v=` cache stamp on every raw URL in it to the current UTC time
(`date -u +%Y-%m-%dT%H%MZ`), fixes any moved or deleted path, and tells the owner the new
opening URL, which works once the PR is merged. The tutor's fetch tool caches by URL, so
without the bump it keeps teaching the old copy. Changing the topics is a refresh: use the
`refresh-learning` skill.
