---
name: refresh-learning
description: Refresh docs/learning/ so the owner's mobile tutor agent teaches from what this repo has actually built. Use when the owner asks to update, refresh or extend the learning material or syllabus, or when a change touches a file listed as a source in docs/learning/README.md.
---

# Refresh the learning companion

`docs/learning/` has two files, and nothing is said in both:

- **`README.md`** is the tutor's entry point and whole prompt. The owner sends the tutor its
  raw URL and asks it to follow the instructions there. It holds the role, how sessions run,
  the tiers, the ground rules, and **the only list of sources**: the batches of full raw URLs
  that the tutor hands back for the owner to paste, and a list of what each source is, by path.
- **`syllabus.md`** holds the topics: tier and why, "Be able to answer" questions, and
  sources named by path and heading. It has no URLs and does not restate the facts its
  sources hold.

The same arrangement runs in `harpguru-cloud`, for the AWS side, with its own tutor. It was
built there first, and everything below about the tutor's fetch tool was found there. The two
tutors are separate: this one covers this repo's side of the AWS pathway, and **reads only
this repo's files**. Keep it that way: a source in the other repo would go stale whenever that
repo changed it, with nothing here to bump the stamp. Where a fact from `harpguru-cloud`
matters, the findings doc here records it.

Facts the tutor's fetch tool imposes, which the README's design depends on:

- Only `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/<path>` URLs work. GitHub's
  `blob` pages are built by JavaScript and come back empty. Raw files have no section anchors,
  so a section is named by its heading, exactly as written.
- A URL is accepted only in the turn it was seen, in the owner's message or a page fetched
  that turn (found 2026-10-18, Claude mobile).
- **The tutor's fetch tool caches by full URL** (found 2026-10-21: it served a syllabus five
  days old, under the same URL, until a query string was added). So every raw URL in the
  README, including the one in its note for humans, ends in a cache stamp,
  `?v=YYYY-MM-DDTHHMMZ` in UTC, the same on all of them. A date alone was not enough: two
  changes merged on one day shared one stamp. GitHub ignores the query string. A new stamp is
  a new URL, fetched fresh. **Every refresh bumps the stamp; it is not optional.**
- **The stamp only survives in links from the owner's message** (found 2026-10-26). A tutor
  that followed the README's links fetched them with the query string dropped, and got old
  copies for every path it had fetched before. So the tutor fetches nothing itself. Its first
  reply is batch 1, copied from the README; the owner pastes it back; the tutor fetches it and
  replies with the next batch, and starts teaching only after the last. Keep that flow, and
  keep it first in the README.
- **The tool fetches at most 25 links in one turn** (found 2026-10-26). So each batch holds at
  most 25 URLs, one per line in a fenced block with nothing else in it, and the count of
  batches in the README ("batch 1 of N") matches the blocks. There is no limit on the number of
  batches, so a source earns its place by being useful, not by fitting a cap.

Facts about the sources:

- **Every source is read from this repo's `master`.** Work here
  lands on `178-…` branches that the owner merges, so `master` is where it settles. Refresh
  after those branches merge, or write the refresh on a branch that merges after them, and say
  which in the hand-over.
- **Every source but the README and the syllabus is written for someone else**: the owner, the
  coding agent, or the machines that run a workflow. Their instructions and links are not for
  the tutor, and the README says so. Keep that, rather than editing those files for the tutor's
  sake.
- **Sources are listed most important first**, so if a session is cut short, what matters
  arrived first.
- **What the repo already records is the source**: the findings doc, the roadmap,
  `docs/release-pipeline.md`, the workflows and the code. Do not write a document for the tutor
  that restates them. Where a question can't be answered from a source, fix the source, in the
  doc where that fact belongs, rather than answering it in the syllabus.

Read both files before changing anything, so you keep their intent.

## Steps

1. **Find what changed.** Read "Where Phase B stands" in
   `roadmap-planning/aws-pathway-findings.md`, or whatever later section records where the
   pathway stands. Compare it with
   the "As of" date in `docs/learning/syllabus.md`. Run `git log --since=<that date> --oneline`
   on `master` and read the new workflows, code and findings. Only work on `master`, or on the
   branch this refresh merges after, belongs. Planned or unbuilt work stays out; the syllabus's
   last section lists it as not yet built.
2. **Update the syllabus.**
   - Add topics for new subjects. Set the tier honestly: **must own** only where the idea is a
     decision or a security or cost property the owner should defend unprompted, not merely
     something used. Most new topics are *should understand*.
   - Revise topics where the code or decisions changed. Check each question can be answered
     from the sources named, by reading them; do not write from memory.
   - Number new topics after the last, and never renumber: the owner's notes refer to them.
   - Move anything now built out of "Not yet built".
   - Update the "As of" date and what is live, released, merged or only on a branch. Copy the
     new date into step 1 of "How a session runs" in the README, which quotes it: the README
     is the one file sure to reach the tutor fresh, so a stale syllabus shows as a mismatch.
3. **Update the README's sources.** They are the only place the tutor gets URLs from, so they
   must match the syllabus exactly: no more, no less. Each source is in two places: its URL in
   a batch, and its path and one line on what it is in "The N sources". Keep them in the same
   order.
   - **Add** every path the syllabus names that is missing, with its full raw URL on `master`.
     Place it by importance: sources for *must own* topics above those only cited by lower
     tiers.
   - **Remove** every entry the syllabus no longer names, not only files that were deleted.
     Every source is pasted and fetched every session, so an unused entry costs every session.
   - **Rebatch** in that order, at most 25 per batch, and update every count that depends on
     it: "N sources", "batch K of M" in each heading, and M wherever the instructions name it.
   - Change the rest of the README only for a reason, and say so in the hand-over.
4. **Bump the cache stamp.** Set every `?v=` in `docs/learning/README.md` to the current UTC
   time, from `date -u +%Y-%m-%dT%H%MZ`, including the opening URL in the note for humans, and
   check that no raw URL in `docs/learning/` lacks it or carries a different one:
   `grep -oE 'https://raw\.githubusercontent\.com/[^ )\`]+' docs/learning/*.md | grep -v '?v=<stamp>'`
   must print nothing. Give the owner the new opening message in the hand-over.
5. **Check the links and names.** Every URL must point at a file that exists on the branch it
   names: check this repo's paths with `git ls-files` (on the branch the refresh merges after,
   if there is one). Every quoted name in the syllabus must be a heading, a bold item or the
   start of a bullet in the file it names, and the reference must say which. Check that each
   named section actually answers the questions that cite it. Report any that do not resolve.
6. **Dry-run a session from the README, with a fresh agent.** You know what the files mean, so
   your own reading hides their gaps; the first fresh dry run on `harpguru-cloud`, on
   2026-10-18, found a cited section that did not exist, a stale entry and five bad references,
   all missed by the author. Commit the branch first, then spawn an agent with no context of
   this work and have it:
   - Role-play the tutor from the owner's one-line message ("Please read <README raw URL> and
     follow its instructions"), with each URL mapped to `git show <branch>:<path>`, dropping
     its `?v=` query string; any other URL
     counts as a failed fetch. Fetching a URL that did not arrive in the owner's message counts
     as a failure of the README, and is reported as such.
   - Play the paste exchange: each reply that hands over a batch is answered by the owner
     pasting exactly that block. Check each handed-over block is the README's, unchanged.
   - Run the batches and the freshness check, show the syllabus, then answer every question of
     at least two *must own* topics from their named sources alone, citing file and heading,
     and saying plainly where a source does not answer.
   - Report, ranked by harm: instructions that are ambiguous or impossible; facts that
     contradict each other or the findings, including in sources the syllabus only cites;
     names that do not resolve; and links in sources that would tempt a tutor to fetch
     something that fails.
   Verify its main claims before acting on them. Fix what is wrong. Then send the same agent
   the fixed branch and ask what is fixed, what is new, and whether every question is now
   answerable.
   - Once merged, a live check against the real URLs, starting from the README's raw URL alone,
     is the final test. Until then `master` serves the old content, so say it is not done.
7. **Hand over.** Branch `178-<slug>`, no attribution trailer in commits or PRs, push and say
   what the branch contains and what it must merge after. Say what the dry run found and fixed,
   what it left and why, and whether the live check was done. Say which topics were added or
   changed and how they were tiered, so the owner can argue with the tiering.

## Between refreshes

A change to a file listed in the README's sources makes the tutor's cached copy stale. In the
same PR, bump the cache stamp as step 4 says, and tell the owner the new opening URL, which
works once the PR is merged. A full refresh is only needed when the topics should change.

## Rules

- No AWS account IDs, portal URLs, email addresses or keys. The repo is public. The app's
  public identifiers in `eas.json` and `app.json` are the one exception, as the roadmap's
  working rules say.
- Do not copy the roadmap, findings or release pipeline doc into this directory; list them as
  sources.
- Write for a tutor who has not seen the repo.
- The URLs only work for the tutor once merged to `master`. Say so if the branch is unmerged.
