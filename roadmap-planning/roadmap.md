# Harp Guru AWS pathway

A plan to extend Harp Guru with a cloud backend and web surfaces, while using that work as
the study vehicle for three AWS certifications.

It exists because course videos are less engaging than real work on a product with real
users, and because a hobby project with no users pushing on it never teaches the
interesting failure modes. Harp Guru is live in both stores, so it does.

**Two goals, and they are held in tension deliberately.** Where they pull apart, this
document says which one wins.

---

## How to use this document

The expected pattern is that an agent takes **one phase** from the list below and produces
a granular plan for it. Since Phase B, the next items in "After Phase B" are smaller than
phases: each is its own PR, begun as its item says. Before doing that, read:

1. This file, end to end. The decisions section matters more than the phase list — most
   plausible-looking proposals have already been considered and rejected for reasons that
   are not obvious from the code.
2. [`aws-pathway-findings.md`](aws-pathway-findings.md) — verified technical facts, the
   domain vocabulary, the tuning data model, and the repo conventions that constrain any
   change made here. Anything dated there should be re-verified before being relied on.

**Working rules, for any session in this repo.** They were in the Phase B handover, now
history, and still hold:

- Work on a branch off `master` named `178-<slug>`. Push it; **the user opens the PRs** and
  merges them. Push normally: the pre-push hook runs the release check, `yarn lint`,
  `yarn tsc` and `yarn test`, and must pass. Never `--no-verify`.
- **No AI attribution** in commits or PRs.
- **No AWS account IDs, portal URLs or email addresses** in either repo. This repo is public.
  The app's own identifiers are the exception, because the build needs them and each is
  public anyway: `eas.json`'s `ascAppId` (the App Store app ID, in the store listing's URL)
  and `appleTeamId` (published in harpguru.com's AASA file), and `app.json`'s EAS
  `projectId` (in every bundle's `app.config`). Add no others without a reason as strong.
- **No AWS credentials or AWS tooling in this repo.** AWS changes are `harpguru-cloud`'s,
  made by its own agent, through the user. `harpguru-cloud` is public: clone it read-only to
  read it. Its findings come back here, to the findings doc, on a branch off `master`.
- **There is no `gh` here.** GitHub's public API answers through `curl`, such as
  `api.github.com/repos/js-jslog/harpguru/actions/runs` for workflow results. EAS builds, the
  stores' consoles and Apple sign-ins are the user's.
- **Record what you find in the findings doc**, dated, as you go: a new section goes at the
  top of "Verified findings", newest first. Changing a file the learning companion reads
  means bumping its cache stamp in the same PR: see `CLAUDE.md`.
- **CHANGELOGs:** a change to a package or app adds an entry under that package's
  Unreleased heading, with its `MAJOR:` or `MINOR:` marker, as the work happens; the
  findings' "Repo conventions" says why. A PR that only changes docs needs none.
- **Commit messages** state what changed as a plain sentence, with no type prefix, and a
  body saying why; the git log shows the style.
- **Code comments say only what the code can't**: a reason, a constraint or a decision
  that reading the code wouldn't reveal. Not what the code does, and not its history (what it
  used to do, or what was fixed), which the git log and the findings hold. A comment may point
  at the planning docs while the work it belongs to is under way, such as a roadmap item or a
  review's finding (`W2`), but the PR that finishes that work clears every such pointer: a
  decision that still matters is stated in the comment itself, and anything still to do
  moves into the planning docs. **Nothing in a comment says how things were**: describe the
  code as it is, and why. Settled with the user, 2026-12-18; the pointers that were left
  over from earlier work were cleared then, so a search of the code for "roadmap" or a stage
  name finds none.

External resources:

- The app source: <https://github.com/js-jslog/harpguru> (this repo)
- The strategic discussion this came from, with fuller reasoning:
  <https://claude.ai/code/artifact/52b8a52b-8d3d-48a2-ad0c-8bd4db0dface>
- Container conventions: <https://github.com/js-jslog/devcontainer-aws-base>, particularly
  its `docs/aws-conventions.md`

**Status: Phases A and B are complete.** Phase B's last step is the app's v18.6.0, merged on
2026-11-29: that sent it to Play's beta track and submitted it for Apple's Beta App Review.
It reaches everyone once promoted to production, item 1 of "After Phase B". What comes next,
and in what order, is under "After Phase B: the order, settled 2026-11-29". **Item 2, the 16 KB
warning, is done**: merged 2026-11-30 as #191, and v18.7.0 was in production by 2026-12-07,
with no 16 KB notification since 17 November. **R8 merged 2026-12-08 as #194, v18.8.0**;
its section, "R8 and Play's DEX optimisation warning", says what's left. Play's deadline for
it is February 2027, and **18.8.0 in production cleared it, 2026-12-16**. **Found 2026-12-08: Apple wants the iOS 27 SDK from April 2027**; see
"The iOS 27 SDK for App Store uploads". **Item 3, the creator tag, is reserved and parked,
2026-12-08**: its key `c` is reserved, and the rest waits on whether the app may ever send an
anonymous request; see item 3. **Next is item 5, the redesign, settled 2026-12-08**, starting
with an Expo upgrade; its table records progress. **5a merged 2026-12-17 as #197, v19.0.0**,
with no ITMS-90725 email. **5b, the review, merged 2026-12-17 as #198**. **5f's first small
release, 5f.1, merged 2026-12-18 as #199, v19.1.0**. **5c, the design, was decided 2026-12-18**
and merged 2026-12-19 as #201. **5d and 5e were built together, 2026-12-19**, on
`178-redesign-build`, cut as v19.2.0: the findings' "The redesign built, stages 5d and 5e";
chosen items went back to the half-height highlight after the user's first look. They
merged 2026-12-20 as #202; then 5g. **5f.2 is parked**. **Next is item 7, the review
prompt, settled 2026-12-20**: built on `178-review-prompt`, and merged only once v19.2.0 is in
production in both stores, **which it is, 2026-12-21**, so item 7 is clear to merge. The
status tables in `harpguru-cloud`'s
[plans](https://github.com/js-jslog/harpguru-cloud/tree/master/docs/plans) are the record of
what has shipped and what is deployed. It is not repeated here, so it cannot
go stale here.

---

## The two goals

### Product

Harp Guru is a harmonica learning tool: a visual harp face showing which scale degree or
pitch each hole interaction produces, across 51 tunings, 12 keys, 12 pozitions and 23
scales, with an explore mode and a quiz mode. It was at v18.4.0 when this was written (v18.6.0 adds
setup links), in the App Store and Play
Store, paid, with a supporting YouTube channel.

It has **no backend of any kind** — no accounts, no telemetry, no server state.

The extension we want, in priority order:

1. **Custom tunings.** More tunings is the single most requested feature. A tuning is a
   tiny document (see the findings doc), so the creator is a small build with a real
   audience.
2. **Shareable setups.** A teacher publishes a link or QR code carrying harp key, pozition,
   tuning and scale; a student opens it and lands in exactly the right configuration.
3. **A commercial thread.** **Ronnie Shellist**, a Hohner ambassador who advocates for Harp
   Guru, and **Hohner** itself, from promoting the PentaHarp. **Both contacts are real but
   old.** Ronnie's is the warmer of the two — the interaction was more direct — though a
   long time has passed there as well. Hohner is not a closed door; it is simply not an open
   one, and nothing here should be planned as though a warm introduction is waiting. The
   plan is built to give a sponsor something measurable, which is the thing sponsors are
   usually unable to get.

Hard product constraints:

- **The app must keep working perfectly with no account and no network.** Every cloud
  feature is opt-in and additive, so any phase can be abandoned without damaging the
  product.
- **Nothing may cannibalise the paid app.** This shapes the web strategy more than anything
  else — see the conclusions below.

### Learning

Certifications in order: **Solutions Architect Associate → Security Specialty → DevOps
Professional.**

Note this is not the order originally assumed. DevOps Engineer is AWS's _professional_ tier
and is generally the hardest of the three; Security is a _specialty_. The project also
produces security-relevant work early (account foundations, identity, KMS) and a mature
deployment story only late. There are no prerequisites between AWS certifications.

The syllabus is served by covering **three architectural shapes**, which is what SAA
actually tests:

| Shape                             | Where it appears |
| --------------------------------- | ---------------- |
| Static and edge delivery          | Phases A and B   |
| Request/response with a datastore | Phase C          |
| Asynchronous orchestration        | Phase C          |

The datastore shape moved from Phase B to Phase C on 2026-11-07, when setup links became
self-describing URLs; see "Settled since writing".

**Budget: 7 hours a week guaranteed, roughly 4 build and 3 study.** Hour figures below are
allocations against that, not estimates to be held to. Around 86 build hours to the end of
Phase D, which is the point to sit SAA.

---

## Repo and container topology

Two repos, two containers, one rule.

> **If it renders a harp face, it belongs in `harpguru`. Everything else belongs in
> `harpguru-cloud`.**

|                 | `harpguru` (this repo)                                  | `harpguru-cloud`                     |
| --------------- | ------------------------------------------------------- | ------------------------------------ |
| Container       | the existing one here                                   | fork of `devcontainer-aws-base`      |
| Toolchain       | Node, yarn, Expo, EAS                                   | AWS CLI, CDK, Terraform, JDK, Python |
| Holds           | the app, the domain packages, the widget, the workbench | CDK, the API, pipelines, analytics   |
| Must never gain | AWS tooling                                             | harmonica domain code                |

### Why the split, and why not a monorepo

The domain packages are **not published to npm and are awkward to publish** — unscoped
names, `UNLICENSED`, and `main` pointing at raw TypeScript with no build step (details in
the findings doc). Sharing them across repos would mean solving that first.

We do not need to. **The API treats a tuning as an opaque document** validated against a
JSON Schema — array lengths, integers in range. It never needs to know what a Paddy Richter
is. That is good architecture independently (dumb pipes, smart endpoints) and it means the
only shared artefact is a versioned JSON Schema, copied into both repos.

The alternative — adding AWS tooling to this container — would put roughly 2GB of CDK,
Terraform, kubectl and JDK into an image that exists to build a React Native app, and would
give an app repo the secrets posture of an infrastructure repo.

### Creating the `harpguru-cloud` fork

First task of Phase A. `devcontainer-aws-base` is built to be forked; its README carries
the canonical steps. In summary:

1. Clone `js-jslog/devcontainer-aws-base` and re-point it at a new repo. **The base is on
   `main`; this fork wants `master`**, to match `harpguru`, which it is worked on alongside.
   Rename before the first push — `git branch -m main master` — and set the default branch
   on GitHub. Doing it afterwards means a GitHub-side rename instead. Later forks of the
   base can stay on `main`: it is the current standard, and only this one has a reason to
   differ.
2. Change the image name in three places: the `image` prop in
   `.devcontainer/devcontainer.json`, the `docker pull` in `runcontainer.ps1`, and the
   `image` var in `buildimage.sh`.
3. Change the workspace volume name in two places: `workspaceMount` source in
   `.devcontainer/devcontainer.json`, and `$workspaceVolume` in `runcontainer.ps1`.
4. Decide whether the cache and credential volumes under `/home/dev` should be shared with
   the base container or separated. If separated, rename them in the `mounts` array **and**
   mirror the names into `runcontainer.ps1`'s `$homeVolumes` list, or `purge` will not find
   them. Sharing `~/.aws` is convenient; consider whether that is wanted.
   The docker-in-docker volume needs no attention — the feature names it after the
   devcontainer id, so a fork gets its own.
5. Build and push the first image manually, immediately:
   `docker build -t <user>/<image>:latest -f Dockerfile . && docker push ...`
   **The build context must be a git checkout** — the Dockerfile runs `git reset --hard` to
   restore symlinks, so a build in a directory with no `.git` fails.

### How the two connect

The widget and workbench are built here but deployed to AWS. **They are deployed by a
GitHub Actions workflow in this repo that assumes an IAM role via OIDC** — the role and the
OIDC provider are created by CDK over in `harpguru-cloud`. No AWS credentials and no AWS
tooling ever exist in this container.

That seam is deliberate and worth preserving: it is also the "no long-lived access keys
anywhere" story that the DevOps certificate cares about.

**Documents flow the other way.** The cloud container clones this repo to `/harpguru` —
deliberately outside its own `/app` workspace — so that an agent working there can read the
roadmap from a working tree and commit findings back to this repo rather than writing them
up locally. That is a checkout, not a dependency: no domain code is built or consumed over
there, and the seam above is untouched. The orientation file carries the details, including
why markdown-only pushes from that container skip the pre-push hook.

### Where the new code goes in this repo

The widget (Phase B) and the workbench (Phase C) are **new workspaces under `apps/`**,
siblings of `harpguru-expo-boilerplate`. They are applications that consume the packages,
not packages themselves. `workspaces` is already `["apps/*", "packages/*"]`, so they are
picked up automatically — but see the repo conventions in the findings doc, because the
root `test` script does **not** pick them up automatically.

**There is a blocker in front of both of them.** `harpguru-core` exports exactly one thing:

```ts
// packages/harpguru-core/src/components/index.ts
export { HarpGuru } from './harp-guru'
```

The entire component tree — `HarpFace`, `HarpFaceFragment`, `HarpRow`, `HarpCell` — is
private. A widget cannot reuse the harp face without `harpguru-core` first exporting it, and
that export is a prerequisite task, not a detail. *Done 2026-11-09: `StandaloneHarpFace`.*

**And the components are coupled to app-wide state.** `HarpCell` reads directly from the
zustand store (`useHarpGuruStore((state) => state.activeDisplayMode)`), and that store is a
single object of 26 fields (at the time) covering everything the app does — quiz degrees, page number,
fragmentation, column bounds, layout facts, size schemes. Rendering one cell therefore
requires a fully populated store, not a set of props.

**Settled 2026-09-23. The widget drives the whole store, and `harpguru-core` exposes the
harp face as one composed component.** The evidence is in the findings doc; the reasoning:

- **Drive the whole store.** Create a store instance, set the fixed tuning, expose only the
  controls the page offers, and leave the quiz and paging state at defaults where it is simply never
  read. The app already runs two independent stores side by side, the harp face reads only
  13 of the store's 26 fields (at the time), and `CallbackOnSourceGlobalProps` already derives all of them
  from `activeHarpStrata`.
- **Not props.** Only 13 files in the tree touch the store — but prop-drilling those fields
  would thread props through all 49. The refactor stays rejected on that arithmetic. The
  "26-plus component files" figure previously written here was the Reanimated file count and
  never belonged to this question.
- **One composed component, not a handful of named exports.** A widget needs a bundle: the
  provider, the derivation component, the harp face, and the resize behaviour that
  `harp-guru.tsx` currently holds in a discarded `useWindowDimensions()` call (which, it
  turned out on 2026-11-09, never recomputed the sizes; see the findings doc). Four named
  exports plus a note saying "and do not forget the resize line" is precisely how that line
  gets left out. One component cannot be assembled wrongly, and it keeps the public surface
  at two exports rather than five. (Built 2026-11-09 as a second entry,
  `harpguru-core/standalone`, so the main entry still exports only `HarpGuru`; the setup URL
  format lives in `harpstrata`.)

### Which container per phase

| Phase                    | `harpguru`                                                  | `harpguru-cloud`                                  |
| ------------------------ | ----------------------------------------------------------- | ------------------------------------------------- |
| A — Ground the domain    | the browser spike                                           | everything else                                   |
| B — The public harpface  | widget, tuning pages, share button, deep-link config        | CloudFront routing, deploy role, request logs     |
| Restyle — the harp face  | bend cells and the brass comb, in the widget and the app    | —                                                 |
| App menus and readability | the drawer, text size, the efficiency review               | —                                                 |
| C — The tuning workbench | creator UI, `TuningIds` widening                            | API, DynamoDB, schema, validation, Step Functions |
| D — Demand signal        | telemetry emission in the app                               | ingestion, Athena, reporting                      |
| E — Verified publishers  | —                                                           | Cognito, publisher console                        |
| F — Harden and migrate   | —                                                           | everything                                        |

The publisher console in Phase E renders no harp face, so it lives in `harpguru-cloud`.
Where it needs to preview a tuning it should embed the widget by iframe — which has the
pleasant side effect of dogfooding the embed before a partner sees it.

---

## Decisions, and why

### Non-obvious conclusions

These reframed the problem and are the reason the plan looks as it does. They are not
recoverable from the code.

**The web version does not compete with the app, because it does a different job.** The app
is a practice tool: drag-heavy, mobile, landscape, paid. Authoring a tuning is form-heavy,
fiddly and genuinely better with a keyboard and a large screen. So the web _authors_ and
the app _practises_. This is what makes a free web presence safe, and it is why we are not
shipping "Harp Guru in a browser" even though Expo makes that nearly free.

**The widget, the canonical tuning pages and the QR-code fallback are the same component.**
One small UI, three routes, differing only in surrounding chrome — promotional on
harpguru.com, minimal and attributed inside a partner's iframe.

**A setup link should fall back to the widget, not to a store page.** Someone scanning on a
laptop has no app to install; someone on a phone would rather see the lesson than a
purchase prompt. Giving the value first means the call to action lands warm — and it
ungates link opens from installs, so the attribution numbers later count a creator's whole
audience rather than the already-converted fraction. (Since 2026-11-07 a setup link is a
self-describing URL: the numbers count setups, and telling one creator's links from
another's waits for the creator tag, brought forward on 2026-11-29 to "After Phase B",
item 3.)

**A browsable gallery is an emergent feature, not a build.** It is worthless until there
are community tunings to browse. What is worth building now is the canonical page per
tuning; the index is a list added later.

**Anonymous aggregate analytics are a commercial product, and they need no accounts.**
Hohner can see what they sell; nobody can currently see what people _practise_. Which
tunings, keys and pozitions are studied — and once the workbench lands, which tunings
people _invent_ — is genuine R&D signal for a manufacturer whose PentaHarp is itself a
novel-tuning product. Because it is anonymous and unlinkable, the regulatory burden is a
privacy-label declaration rather than a compliance programme.

**Identity is for partners, not for the audience.** A closed set of perhaps a dozen
invited, hand-approved publishers can be held to MFA and needs no self-service signup —
which removes password-reset abuse, bot signups, verification at scale and deletion volume,
while keeping federation, claims, delegated administration and audit. Those are the
examinable parts, and the tedious parts are the ones we skip.

**Provenance is the reason publishers exist at all.** Named tunings have living inventors —
Brendan Power, Lee Oskar, Will Wilde. An anonymous document cannot credibly hold a name, so
without verification a public gallery misinforms learners and irritates people whose
goodwill is worth keeping.

### Locked decisions

Reopen only with a specific new reason, and say what it is.

- **No login in the app, ever.** The app performs unauthenticated reads only. This keeps
  Apple guideline 4.8 (Sign in with Apple) and 5.1.1(v) (in-app account deletion)
  permanently untriggered — a permanent exemption, not a temporary dodge. Identity, when it
  arrives, is web-only.
- **The widget's scope is frozen.** One tuning per instance. No quiz mode, no multiple pages,
  no tuning picker, no saved state. Feature creep here is the one thing that would genuinely
  cannibalise the paid app. **Configuration and cell interaction never share a page**
  (settled 2026-11-07):

  | Page | Configuration | Cell interaction | Scale flash |
  | --- | --- | --- | --- |
  | `/s/` setup link | none: fixed by the teacher's URL | yes | yes |
  | `/t/<tuning>` | presets, one per pozition the tuning is designed for, each with its scale, on a C harp; and degree or pitch display (narrowed 2026-11-09) | no | no |
  | `/e/` embed | none: fixed by the partner's URL | yes | yes |

  Every page is public, so withholding a control is only worth doing for the page's own
  purpose: what anyone can reach is the union of all three. A lesson with several setups is
  several links; a partner showing several is several embeds. Hand-editing a URL to reach
  any setup with interactive cells is accepted, not guarded: whoever does it is invested.
- **No audio processing.** Descoped by product philosophy: Harp Guru identifies the note a
  player is aiming for, and a dedicated tuner is more direct for hitting it. Recording and
  analysing a lick is product drift. The asynchronous architecture it would have taught
  comes from the publication pipeline instead — the pillar was about _shape_, not audio.
- **No mobile release pipeline.** Store delivery is mostly an EAS concern rather than an
  AWS one, and every DevOps surface it would teach arrives via the API and site deploys.
- **Do not publish the domain packages to npm.** Hours of non-AWS work for a dependency the
  architecture does not need.
- **Java arrives as a migration, never as a first implementation.** The API ships in
  TypeScript and is rewritten onto Fargate behind an unchanged contract in Phase F. Never
  duplicate logic to manufacture a Java opportunity — AWS matters more than Java here.
- **Terraform is for deliberate labs only.** CDK is primary: CloudFormation is examinable
  and holds state server-side, which matters in a disposable container. Never build the
  same thing twice.

---

## Phases

Each ships something a real user can touch.

### Phase A — Ground the domain · ~14 hrs · mostly `harpguru-cloud`

Ships: harpguru.com serving a real site over HTTPS.

- **Spike first (~1 hr, in this repo) — done 2026-09-23, and it passed.** The harp face
  renders well in a desktop browser and cells respond to the mouse. Menu scrolling does not
  work, which is outside the widget's scope; the findings doc records the mechanism and
  what it means for Phase C.
- Create the `harpguru-cloud` fork (steps above).
- Second AWS account under Organizations; SCPs; org CloudTrail; Config; GuardDuty.
- **Budget alarm before the first deploy.**
- `cdk bootstrap` in `eu-west-2`, and for the workload account also in `us-east-1`, where the
  certificate stack has to live.
- Route 53 hosted zone for harpguru.com, then repoint the nameservers at Heart Internet.
  **Delegate, do not transfer** — registration can stay where it is. The domain is parked on
  `79.170.40.4` with no HTTPS, so no website can break. **Mail is live, though:**
  the domain's public contact mailbox forwards through Heart, so its `MX` and `mail` records go into the
  new zone before the nameservers move. See the findings doc.
- ACM certificate **in us-east-1** — a CloudFront requirement regardless of where
  everything else lives.
- S3 + CloudFront with OAC; security headers via a **response headers policy**, not
  CloudFront Functions. Fixed headers are configuration: there is nothing to test and no
  per-request charge. Functions are kept for logic that depends on the request, such as the
  `www` → apex redirect here and the geo-aware links in Phase D. Settled 2026-09-26. The
  earlier wording predated response headers policies, which arrived in late 2021.
- Landing page: store links, YouTube channel.
- `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`, served as
  JSON over HTTPS with **no redirects**. Universal Links and Android App Links both require
  this, so **nothing in Phase B works without it**.

AWS: S3 · CloudFront · OAC · Response headers policies · CloudFront Functions · Route 53 · ACM · CDK · Organizations · CloudTrail · Config · Budgets · IAM

### Phase B — The public harpface · ~30 hrs · both repos

Ships: a live, configured harp face anyone can open from a QR code.

A **new, deliberately small UI** — not the app on the web.

In this repo (a new `apps/` workspace — see "Where the new code goes"):

- **Prerequisite:** export the harp face component tree from `harpguru-core`, and settle the
  store question. Both are described in the topology section and both block everything else
  in this phase.
- The widget, in the three page types of the frozen-scope table under "Locked decisions":
  interactive cells and the scale flash on `/s/` and `/e/`, configuration controls on `/t/`.
  On `/t/`, playing key is **derived output, not a control**. Since 2026-11-09 the harp key
  is fixed at C and a preset picks the pozition and its scale, so covariance stays off the
  page; see "Settled since writing".
- **The URL is the page's state, on all three.** One parameter format, read by the bundle
  after load; changing a `/t/` control rewrites the address bar without a reload, so every
  view can be shared. Validation differs: `/s/` and `/e/` accept any real setup, `/t/` only
  the options its controls offer, and a bad parameter falls back to that control's default
  and corrects the address bar rather than failing.
- **Shared URLs are a permanent contract.** QR codes get printed. Tuning identifiers need
  stable slugs (`TuningIds` values are display strings such as `'Major diatonic'`), the format
  must leave room for Phase C's custom tunings, and `/t/`'s option lists may only grow.
- Click-to-toggle rather than drag: a different input model from the app's, and simpler.
- Responsive sizing into an iframe of unknown width. A harp face is 10–16 holes wide and a
  partner's sidebar may be 320px. The app's existing zoom option suggests this problem is
  already familiar. *Done 2026-11-09:* the discarded `useWindowDimensions()` call in
  `harp-guru.tsx` re-rendered but never recomputed the sizes. `StandaloneHarpFace` now
  sizes itself to its own box, and the app on the web follows a resize; see the findings doc.
- **Trim the bundle.** 4 MB of the 6.2 MB web export is `@expo/vector-icons` fonts. An
  embed that drops megabytes onto a partner's product page will not stay on it. *Done
  2026-11-09: 1.8 MB, no fonts.*
- Two chrome variants: promotional on harpguru.com, minimal and attributed in an embed.
  Hohner will not host a buy-the-app call to action on their own product page.
- **The pages' first design, usability before styling** (settled 2026-11-10; see "What should
  the pages look like?"). Every page is drawn at desktop and phone size on the design canvas,
  <https://claude.ai/artifact/CnaqHKM1dGhLDvMybpe3Wv>, page "proposal", boards ending `B` (a
  private claude.ai artifact, read with the Artifact tool). *All of it done 2026-11-10 and
  2026-11-11, and released with v18.5.0; see "Where Phase B stands" in the findings doc.*
  - `/t/` as a **field guide** to its tuning: a sentence on what the tuning is, each preset
    with a line on what that pozition is for, the home note for the chosen pozition (where
    on the harp the song key sits), and a short key to reading the harp face. The text for
    the 10 tunings is written and checked (2026-11-10, in `tuning-presets.ts`), and the home
    holes are read from the reeds. The key to reading the harp face is drafted on the phone
    board (accepted 2026-11-10): one line above the face, with the face's own column labels,
    and the full key in a collapsed "How to read the harp" below it. *Done.*
  - **On a phone, the harp face stands upright**: a row per hole, draw notes on one side of
    the hole number and blow notes on the other, bends beyond them. Sideways, a 10-hole face
    is too small to read at phone width. *Done 2026-11-10: the face is turned, not laid out
    again; see the findings doc.*
  - **Choosing another tuning** from a drawer, from the left on a desktop and from the bottom
    on a phone, grouped as the app's tuning menu groups them. Each entry is a link to
    `/t/<slug>`, carrying the display mode, so every tuning page keeps its own head, links
    to the others for crawlers, and works with back and new tabs. *Done.*
  - A one-line note that the page is deliberately simple and the app has every key,
    pozition and scale, on `/t/` and `/s/` but not in embeds. *Done, in the boards'
    wording: "Deliberately simple. Every key, position and scale is in the app."*
  - Chosen controls carry a border as well as the pink fill, which alone is too faint
    against the page. *Done.*
  - **The legend's degrees are bordered, with gaps between them, and each clips its own
    slide.** Unselected degrees were white on white, so the legend read as ill-defined. And
    an unselected degree's colour slides one legend-width to the left, which only hides it
    because the app's legend sits against the screen edge; a standalone harp face's legend
    sits beside the page's own content. Each row now clips its own fill, so the slide
    stays in its frame wherever the legend is. The animation is unchanged. The legend is
    `harpguru-core`'s, so the app gets the same look in its next release. *Done, in the
    app from v18.5.0.*
- Generate a canonical page for each of the 51 built-in tunings (narrowed 2026-11-09 to 10 of the
  most played, to start; see "What does `/t/` let you change?"). **One page per tuning, not
  per permutation** — 51 tunings × 12 keys × 12 pozitions × 23 scales is over 160,000
  near-identical pages, which is textbook doorway spam and gets penalised. A page's presets
  change client-side, as query parameters (narrowed 2026-11-09: see "What does `/t/` let you
  change?"), and each page declares the bare `/t/<tuning>` as
  its canonical URL. `/s/` and `/e/` are kept out of the index.
- **A share button in the app**: it builds the `/s/` URL for the setup on screen and draws
  its QR code on the device. No network, no account, no write. *Built in step 7, opened from the
  scales menu's third page (from the Display drawer since 5d, 2026-12-19); device-tested
  2026-11-29. See "Where Phase B stands".*
- **Deep-link configuration** (`associatedDomains`, intent filters) and **opening a link,
  app first**: when the app is installed, a `/s/` link opens it, and the app asks where the
  setup goes — harp face 1, harp face 2, or open in the browser. A lesson of several setups
  may work better as browser tabs; the user with the app must never be worse off than the
  one without. "Open in the browser" re-opens the URL with a marker the link rules exclude.
  *Built in step 7, with the picker listing any number of harp faces; device-tested
  2026-11-29.*
- **The app validates every incoming URL.** Anyone's QR code now drives the app's state; a
  malformed or hostile link is refused cleanly, and never crashes the app or corrupts a harp
  face. *Built in step 7: every link is read with `readSetupUrl`.*

In `harpguru-cloud`:

- One CloudFront distribution, several behaviours: apex to marketing, `/t/*` to tuning
  pages, `/e/*` to embeds, `/s/*` to setup links. Cheaper than several distributions,
  and behaviour ordering is examinable. The pages come from a second bucket that this repo's
  workflow deploys to, so the site's own upload can never prune them. The cache key ignores
  query strings: one cached copy per page, whatever it is configured to show.
- A `frame-ancestors` response headers policy restricting embeds to a partner allowlist —
  a genuine security control rather than a contrived one. `/t/` and `/s/` refuse framing.
- Request logs. Every browser view's configuration is in its URL, so the logs count which
  setups and tunings are opened, and embeds per partner, without a datastore.
- The GitHub OIDC provider and the deploy role this repo's workflow assumes (see "How the
  two connect").
- The `/s/*` rule in `apple-app-site-association` becomes the exact path `/s/`, so the
  open-in-browser marker `/s/web` falls outside it (settled 2026-11-09). *Live 2026-11-11.*

Nothing is dynamic at request time: prerendered HTML plus a client bundle. No server
participates in a page view, and there is no setup datastore: a setup link is a
self-describing URL (settled 2026-11-07).

AWS: S3 · CloudFront behaviours · Cache policies · Response headers policies · CloudFront Functions · CloudFront logging · IAM OIDC federation

### After Phase B: the order, settled 2026-11-29

Recorded with the user on 2026-11-29, as v18.6.0 was about to merge, so the plan doesn't live
only in one session's memory. Each item is its own PR in this repo unless it says otherwise.

1. ***Done: overtaken by 18.7.0, in production by 2026-12-07.*** **Promote v18.6.0 to production in both stores.** The merge reaches open testers only;
   until the production release carries it, almost nobody can make a setup link. The user's
   step, in the stores' consoles. *2026-11-30: promoting 18.6.0 brings the share button but
   not the 16 KB fix, since Android 18.6.0 carries the library item 2 removes. The user is
   promoting 18.6.0 as soon as both stores' reviews finish; 18.7.0 follows it.*
2. ***Done: merged 2026-11-30 as #191, v18.7.0.*** **Android's 16 KB memory pages.** The Play Console
   warns that the app may crash on devices with 16 KB memory pages. Google Play requires apps
   targeting Android 15 and later to support them. The user's reading on 2026-11-29 was that
   the deadline is a month or two away; unverified, and a recollection that the requirement
   took effect in late 2025 suggests it may already apply. If it does, Play accepting
   v18.5.0's and v18.6.0's uploads is some evidence that those bundles comply, and the
   warning is about something older. (*Superseded 2026-11-29: the deadline is 2027-02-01,
   so Play accepting those uploads says nothing. See the findings.*) Its own PR, branch
   `178-16kb-pages` or similar. How to start:
   1. **Ask the user first.** The Console is theirs; a session here can't see it.
      - The warning's exact text: where it appears, the release it names and its
        **version code** (Play names version codes, which EAS owns, not version names; see
        `docs/release-pipeline.md`, "Build identity is not release version"), the track
        it's on, any library it names, and the deadline.
      - What is on the production track now, by version and version code, and whether item
        1's promotion has happened.
      - Whether EAS's Android build of 18.6.0 succeeded and Play accepted it on `beta`: the
        findings record only the workflow runs, not the builds.
   2. **What the warning names decides the cause.** Every release from v17.0.0 (2026-09-01)
      to v18.6.0 has the same native stack, Expo 57 and React Native 0.86, and a
      byte-identical `yarn.lock` (checked 2026-11-29). So:
      - **If it names v16.x or older** (v16.0.0 was Expo 54 and React Native 0.81), the
        cause is that old bundle on a track, and it clears when a compliant release is
        promoted there (item 1). The merge alone only reaches the beta track.
      - **If it names any 17.x or 18.x**, 18.6.0 almost certainly has the same problem, and
        promoting it clears nothing: check a build (step 3) and fix (step 4).

      Expo 57 and React Native 0.86 are expected to build 16 KB-compatible, from memory
      rather than checked, and no native library is prebuilt in `node_modules` (checked
      2026-11-29: `find node_modules -name '*.so'` finds none, and the prebuilt `.aar`
      files in Expo modules' local Maven repositories hold none either). Native code is
      compiled in the EAS build, or comes from React Native's and Hermes's published Maven
      packages, which is where a 17.x or 18.x problem would be.
   3. **To check a build, not take the warning's word:** ask the user to download the
      Android bundle (`.aab`) of **the release build**, the one from the merge commit
      `caea1d5c` that went to `beta` (branch test builds carry 18.6.0 too), from its build
      page on EAS, and put it in the container at a path they name, outside the repo (a
      session here has no EAS access). Unzip it into a new, empty directory. In an `.aab` the
      native libraries are under `base/lib/<abi>/`, not `lib/<abi>/` as in an APK, so a search of
      the APK path finds nothing and looks like a pass. For each `.so` under
      `base/lib/arm64-v8a/` and `base/lib/x86_64/`, the 64-bit ABIs the requirement covers,
      read its program headers with `readelf -lW` (installed in this container): every
      `LOAD` segment's alignment should be `0x4000` (16 KB) or more, where `0x1000` means
      4 KB. The Play Console's App bundle explorer may also show this per bundle.
      *Since 2026-11-29 that check isn't enough* (the findings doc's "Android's 16 KB
      memory pages"). The Console says the app is aligned for 16 KB but that some libraries
      were built with an older NDK. So also read each `.so`'s `.note.android.ident` note,
      which records the NDK that built it, and check how the bundle packs them, which
      `bundletool dump config` would print as `PAGE_ALIGNMENT_16K`. There's no Java here
      for `bundletool`, so use the commands in the findings' "How to check an Android
      bundle", which cover all of this.
   4. **If a library does fail,** it's a dependency to update or an Expo setting to change.
      Cut the next version first, then a test build and the same check. The rule in
      `docs/release-pipeline.md`, "The exception: a version that has been released", is
      Apple's, so an Android-only test build wouldn't hit it, but a changed native
      dependency ships to both platforms, and cutting early costs nothing.
   5. **Record what was found**, and the date, as a new section of the findings doc, even if
      the answer is "nothing to change". The findings doc is a learning-companion source, so
      the same PR bumps its cache stamp, as `CLAUDE.md` says.

   **Where it stands, 2026-11-30.** 18.6.0's bundle is aligned for 16 KB on both of Google's
   tests. One library, `androidx.graphics:graphics-path`, was built with NDK r25c, and the
   rest with r27. It came from `expo-router`, which the app never used, through `@expo/ui`
   and Jetpack Compose. The branch `178-16kb-pages` removes `expo-router`, and is cut as
   **v18.7.0** (the app's package at 11.2.0), so it is ready to merge once checked. The
   findings doc's "Android's 16 KB memory pages" has the evidence. What remains, in order:
   1. **A test build of the branch, on both platforms**, as `docs/release-pipeline.md`,
      "Running a test build", describes. The user runs it. Removing `expo-router` drops
      native modules from the iOS build too, and the merge sends 18.7.0 to Apple's review as
      well, so iOS is tested alongside. The builds land in closed testing: Play's `internal`
      track and internal TestFlight. The `.aab` is on the Android build's page on EAS.
   2. ***Done 2026-11-30: 18.7.0's bundle passes, version code 46; see the findings.***
      **Check its bundle.** The user copies the `.aab` in with `docker cp` (the container's
      ID is its `hostname`) to a path outside the repo. Unzip it into a new, empty directory
      and run the commands in the findings' "How to check an Android bundle". It passes if
      `libandroidx.graphics.path.so` is gone, no library is older than r27, every `LOAD`
      alignment is `0x4000` or more, and the packing check prints `16K`. `libc++_shared.so`'s
      r27-beta1 counts as r27 here: it was in 18.6.0 too, and step 5 says when to look at it.
      First, check the bundle's package and version name say `com.jslog.harpguru` 18.7.0: on
      2026-11-29 the first file offered was another app's bundle. Note its version code too,
      which is the number the Console uses. Record its `classes*.dex` sizes in the findings,
      as R8's baseline, beside 18.6.0's.
   3. ***Done 2026-11-30: both work, by the user's test.*** **Use both builds on a device**,
      an Android phone and an iPhone: open both harp faces, the menus, a quiz, the share
      sheet and its QR code, and a `/s/` link into the app. A removed dependency can only
      fail at run time.
   4. ***Done: recorded 2026-11-30, and merged the same day as #191; see the findings.***
      **Record the result** in the
      findings section, dated, and bump the learning companion's cache stamp again, as
      `CLAUDE.md` says, giving the owner the new opening URL. Then the user opens the PR and
      merges it, which releases v18.7.0 to Play's beta track and Apple's review. The merge
      also redeploys the widget, since `deploy-widget.yml` runs on any change to `yarn.lock`.
      Expect that: its export was checked on the branch on 2026-11-30, and builds as before,
      at 1.8 MB, without the packages `expo-router` brought.
   5. ***Done 2026-12-07: 18.7.0 is in production, and no 16 KB notification has come since
      17 November, so nothing more is traced; see the findings.*** **Promote 18.7.0 to
      production** in both stores (item 1's step, for the newer
      version, which overtakes 18.6.0 whether or not that was promoted), and ask the
      user whether the Console's warning clears for its version code. If it doesn't, the
      next suspects are the r27 builds that aren't r27b: `libc++_shared.so` (r27-beta1)
      and `libzstd-kmp.so` (r27, from `com.squareup.zstd:zstd-kmp-okio`). Trace them as
      the findings traced `graphics-path`, through the bundle's `dependencies.pb`.

   Then **R8**, its own PR, once v18.7.0 has merged: see "R8 and Play's DEX optimisation
   warning", below. Settled 2026-11-29 with the user that it doesn't ride in v18.7.0.
   It comes before item 3: settled with the user on 2026-11-30.
3. **The creator tag. Reserved, and the rest parked, 2026-12-08, with the user.** The key `c`
   is reserved in the URL format (the findings' table and the header of `setup-url.ts`), read
   and written by nothing, so no other meaning can claim it before a printed link needs it.
   Nothing else is built. The facts behind this are in the findings' "The creator tag: what
   the logs can count".

   **Why it's parked rather than built.** The tag exists to show a partner's direct reach:
   loads of the links they handed out, to keep Ronnie motivated, and as supporting evidence
   for Hohner, whose main pitch is Phase D's aggregate demand signal and needs no tag. Settled
   with the user: **direct reach only, never passed on.** A re-share, a copied address or a
   bookmark doesn't count for the creator, and the pages already drop the tag when they
   correct their address, which is what that needs. Three things stood in the way of building
   more now:
   - **Opens straight into the app are never logged.** The operating system hands a `/s/` link
     to the app without asking harpguru.com. Teachers who promote the app, Ronnie first among
     them, would look smallest for doing what the product wants. Any tagging built before
     this is answered builds that bias in.
   - **The logs count opens, not people.** No IP address and no cookie, by choice since
     2026-11-27, so a class coming back through the same link many times looks like many
     visitors. On small numbers, how a link happens to be used can swamp the count. A report
     says "opens of links handed out", never "people reached".
   - **Tagging by hand won't happen consistently**, and a partner won't add a tag on every
     share. Waiting for Phase E doesn't make it automatic: the app has no login, ever (a
     locked decision), so the share button can't know who is sharing. Phase E can issue a
     tag, ideally as a link the partner taps once to save it in the app, and check at counting
     time that it was issued; the app's part is still a saved-tag setting.

   **What unparks it:** the user's decision whether the app may ever send an anonymous request,
   for example when it opens a link. That is Phase D2's telemetry question arriving early, so
   it is decided with item 6: ask the user at stage 5g, before item 6 begins. Then the tag is designed in one piece: an issued code, a one-tap
   link that saves it in the app, the app's setting, the app's request on opening a link, and
   counts from the logs and those requests together. Not checked: whether the UK's Data (Use
   and Access) Act 2025 exception for analytics used for statistics, with an opt-out, is in
   force and would cover that request without opt-in consent.

   Settled along the way, for when it is built: values lower-case `[a-z0-9-]` up to about 32
   characters, read case-insensitively, anything else ignored; the app's privacy policy and
   harpguru.com's notice gain a line before tagged links are handed out.

   **The approach to Ronnie doesn't wait for it.** Per "Partner strategy", it leads with what
   he gets, links that work for his whole audience; numbers matter for Hohner, at Phase D.
4. **Learning resources in this repo.** On harpguru-cloud's advice, the material on what
   this repo built goes here rather than into harpguru-cloud's `docs/learning`: how the
   release and deploy pipelines sign in to everything (GitHub secrets and environments,
   OIDC from this side, iOS signing, Play App Signing); deep links from the app's side; the
   widget's deploy workflow; the setup URL as a permanent contract; and release mechanics.
   *Built: drafted by harpguru-cloud on 2026-11-29 as `178-learning-companion` (#189)*: `docs/learning/` (the tutor's prompt and its syllabus), the
   `refresh-learning` skill that maintains them, and a `CLAUDE.md` rule that a PR changing a
   file the tutor reads bumps its cache stamp.
5. **The redesign, then Ronnie. Next, settled 2026-12-08 with the user.** The app Ronnie is
   shown should be one he can be newly keen on, so the redesign comes before the approach to
   him, and before any more AWS work: the user accepted the delay to Phase D, and to sitting
   SAA, knowingly. No time limit; the user checks in on progress, so the table below is the
   record of where it came from and what remains. Each stage is its own PR, and so its own
   release to Play's beta track and Apple's review.

   **Production is held for the redesign's look**: the releases that change how the app looks
   or is laid out (5d, 5e and 5f) aren't promoted until all of them are ready (promotion is
   the user's step), so Ronnie meets one coherent app. The exception is 5f.1, which the user may promote
   on its own (2026-12-18). 5a, the Expo upgrade, changes nothing
   to see, so it isn't held: it merges and may be promoted on its own.

   **Watch for 18.8.0's promotion, and the deadlines behind it.** The user wants 18.8.0 in
   production as soon as Play allows: it waits up to a week for its testing view to
   complete, then a review for production (the user, 2026-12-09). The redesign doesn't wait
   for it. Every session working on item 5 asks the user, at its start, whether 18.8.0 (or
   a later release) has reached production, and records it here. Once it has:
   - ask whether Android vitals still shows the DEX optimisation warning (R8 step 7, Play's
     deadline February 2027), and record the answer in the findings;
   - if any deadlined warning is unresolved (the DEX warning, or Apple's iOS 27 SDK notice,
     due April 2027, if 5a hasn't settled it), **return to it before the next redesign
     stage**, as its own PR.

   **2026-12-09: 18.8.0 is not yet in production**, by the user at the start of 5a. The user
   asked that every session keep checking, through the whole redesign and not only at its
   start, whether the deadlined fixes have done their job in the Play Console (R8's DEX
   warning) and App Store Connect (ITMS-90725), and return to any that haven't.

   **2026-12-10, settled with the user:** 18.8.0 is released on Android only. Its iOS release
   build never reached App Store Connect (the findings' "18.8.0's iOS release never reached
   App Store Connect"), and it isn't resubmitted, since it adds nothing an iPhone user sees.
   5a merges once Android's 18.8.0 is in production, and 19.0.0 is then released on both
   platforms together.

   Not checked: whether 18.8.0 can still be promoted once a later release has replaced it on
   Play's beta track. If 5a is ready to merge before 18.8.0 is promoted, ask the user before
   merging.

   **2026-12-16: 18.8.0 is in production on Android, and the DEX warning has cleared** (the
   findings' "18.8.0 in production clears the DEX warning"). 5a can merge. Keep checking
   Apple's ITMS-90725 once 19.0.0 is uploaded, and the Console's R8 recommendation once 19.0.0
   is in production.

   **2026-12-17: 5a merged as #197, v19.0.0**, and no ITMS-90725 email followed its upload
   (the user), so Apple's iOS 27 SDK notice is settled. Still to ask: once 19.0.0 is in
   production, whether the Console's R8 recommendation has shrunk to resource shrinking
   alone. The user chose not to wait for that before starting 5b.

   **2026-12-17, later: 5b merged as #198**, and 19.0.0 is not yet in production (the user, at
   the start of 5f). The R8 question still waits on its promotion.

   **2026-12-18, at the start of 5c** (the user): 18.8.0 is still the latest in production.
   19.0.0 won't be promoted; 19.1.0 (5f.1) may be soon, on its own. So the R8 recommendation
   is still the 2026-12-16 reading (optimisation, resource shrinking, Android Gradle plug-in 9),
   and the question moves to 19.1.0: once it is in production, ask whether resource shrinking
   alone remains. No deadlined warning is open.

   **2026-12-19, 5c merged as #201**, at the start of 5d and 5e. Production was not asked: the
   session ran unsupervised (the user's choice, below). The last answer stands: 18.8.0, with
   19.1.0 perhaps promoted on its own.

   **2026-12-20, 5d and 5e merged as #202**, v19.2.0, after the user's test build; its release
   build was running (the user). Production was not asked: the session only planned item 7.
   The user hopes to promote v19.2.0 before Christmas 2026.

   **2026-12-21** (the user, at the start of item 7's build): **v19.2.0 is in production on
   Android**, and its iOS release is in Apple's review. The Play Console's two recommendations
   remain, now against release 57 (19.2.0): edge-to-edge, and R8 optimisation. Resource
   shrinking is the part of R8's that 19.0.0 left off; whether that alone keeps the notice up
   isn't checked. Neither has a deadline.

   **2026-12-21, later** (the user): **v19.2.0 is in production in both stores.** The redesign
   has reached everyone, so 5g's promotion is done; the message to Ronnie and item 6's decision
   remain.

   **2026-12-23: the message to Ronnie is sent** (the user), from the owner's personal address,
   since the harpguru.com mailbox no longer sends (the findings' "harpguru.com mail forwards
   only"). It was written as a follow-up to their last exchange (see "Partner strategy"), and
   led with what he gets: share links that open the exact setup in the app or in a browser, so
   they work for his whole audience; screen sharing a setup from the browser; and an embed,
   with the owner's help. No numbers, no creator tag, no mention of Hohner. Next in 5g: his
   reply, if any, and item 6's decision, with whether the app may ever send an anonymous
   request (item 3).

   | Stage | What | Status |
   | --- | --- | --- |
   | 5a | **Upgrade Expo**, from 57 to 58, released on its own | merged as #197, v19.0.0 |
   | 5b | **Review performance and animation**: a ranked list of findings, no changes | merged as #198 |
   | 5c | **Design** the drawer and the restyle on the design canvas, before any code | merged as #201 |
   | 5d | **The drawer and the menus**: the three gold toggles become one drawer, share moves into it, and every menu is restyled | merged with 5e as #202, v19.2.0 |
   | 5e | **The restyle**: circular bends, thin overblows and lighter home rows, straight into the app | merged with 5d as #202, v19.2.0 |
   | 5f | **The review's fixes**, a first small release before 5d (F1, F2, F4, W1, W3, A1, A2, A4), the rest as the review's order says | 5f.1 merged as #199, v19.1.0. 5f.2 (W2, A5, A9, A12) parked 2026-12-18 |
   | 5g | **Promote to production**, then approach Ronnie, per "Partner strategy" | in progress: v19.2.0 in production in both stores, 2026-12-21; message to Ronnie sent 2026-12-23, awaiting a reply; item 6 to decide |

   **Keeping the table:** a stage's status is `not started`, `in progress on 178-<slug>`, then
   `merged as #NNN, vX.Y.Z` (or `done, <date>` for a stage with no PR). The session doing a
   stage updates its row on that stage's branch; the merge itself is recorded on the next
   branch, as "Record … merge" commits have been (for example `f09fdea5`). Anything a stage
   learns goes in the findings, dated, newest first.

   **PR titles start `Redesign <stage>:`**, so the series groups together when scanned (the
   user, 2026-12-18): for example `Redesign 5c: …`, `Redesign 5d: …`. Stage 5f comes in
   several releases, numbered in order: `Redesign 5f.1: …`, `Redesign 5f.2: …`. A release
   ends the title with its version, as `(v19.1.0)`.

   **Who does what, throughout:** a session here edits, tests, commits and pushes. The user
   opens and merges PRs, dispatches test builds (Actions → "Test build"), uses builds on an
   Android phone and an iPhone, reads the Play Console, App Store Connect and Apple's emails,
   copies files in with `docker cp` (the container's ID is its `hostname`), and promotes.

   - **5a, Expo 57 to 58, first, by the user's choice**, though heavy: the animation and
     performance work then happens once, on the stack it ships on, rather than being redone
     after an upgrade the iOS 27 SDK deadline (April 2027) may force anyway. Expo 58 was
     published on 2026-09-29, after iOS 27, and is npm's `latest`; 59 is in canary (npm, read
     2026-12-08). **Go to 58 now; don't wait for 59** (the user, 2026-12-08): 58 to 59 later is
     a smaller step than holding the redesign. On a branch off `master` such as
     `178-expo-58`:
     1. **Read how the last upgrade went**, for its traps only. The Expo 54 to 57 upgrade
        (#165, v17.0.0) was planned in `EXPO_57_UPGRADE_PLAN.md`, deleted once done: read it
        with `git show a89ffe4d:EXPO_57_UPGRADE_PLAN.md`. Traps that may recur:
        `react-native-worklets` and Reanimated pinned exactly to the versions Expo's own
        native binary carries; config keys removed from `app.json`'s schema; a Hermes
        regression with worklets in one SDK. **Its build and release steps are superseded**
        by `docs/release-pipeline.md`: it bumps `ios.buildNumber` and `android.versionCode`,
        which the release check now refuses, builds Android only, locally, and tests in Expo
        Go. Don't follow those.
     2. ***Done 2026-12-09, steps 1 and 2: see the findings' "Expo 57 to 58: what the upgrade
        brings". SDK 58's default EAS image has Xcode 27.1, and its Android template turns R8
        optimisation on.*** **Read Expo's SDK 58 changelog and upgrade guide**, and React Native's and
        Reanimated's for the versions it brings, against what this app uses. Check whether
        SDK 58's default EAS build image carries Xcode 27 (see "The iOS 27 SDK for App Store
        uploads" for what to do if not). Record the analysis as a dated section of the
        findings before changing anything, and ask the user about anything that changes the
        plan.
     3. **Upgrade all three workspaces that pin the stack, in lockstep**:
        `apps/harpguru-expo-boilerplate` (the app), `apps/harpguru-widget` and
        `packages/harpguru-core`, each of which pins `expo` or Reanimated and worklets. In
        each app, from its own directory (Yarn 1 workspaces), `npx expo install expo@^58.0.0
        --fix`; `--fix` alone only aligns with the Expo already installed. Edit
        `harpguru-core`'s `package.json` by hand to match. Reinstall from clean, then run
        `npx expo-doctor` in the app.
     4. **The root's `app.json` and `eas.json` are stale leftovers** (`com.jslog.root`, another
        project ID, no submit profiles); the real ones are under
        `apps/harpguru-expo-boilerplate/`. Don't upgrade from the root. Propose deleting the
        root copies to the user, in 5a or apart. *Agreed 2026-12-09: deleted in 5a.*
     5. **CHANGELOGs**: an Expo SDK or React Native upgrade has always been `MAJOR:` (the
        app's 17.0.0, 10.0.0 and earlier; `harpguru-core`'s React Native peer), exact pins
        `MINOR:`. Entries in the app's, `harpguru-core`'s and the widget's CHANGELOGs, so the
        cut is expected to be the app's v19.0.0. Cut it with `/cut-release`, early.
     6. **Check what can be checked here**: `yarn lint`, `yarn tsc`, `yarn test` (the pre-push
        hook runs them), and the widget's web export, which the merge redeploys since
        `deploy-widget.yml` runs on `yarn.lock`: it should build at about 1.8 MB with no
        fonts, as in the findings' "Phase B: the widget built". There is no device or
        simulator in the container. Expo Go for SDK 55 and later isn't in the app stores,
        only at expo.dev/go (the old plan's §3.13), so ask the user whether to try the app in
        it first (`yarn tunnel` in the app) or go straight to the test build.
     7. *Steps 3 to 6 done 2026-12-09: upgraded, cut as v19.0.0 and pushed; see the findings'
        "Expo 57 to 58". Expo Go was skipped for the test build, by the user's choice.*
        **The user's part**: dispatch a test build on both platforms (`docs/release-pipeline.md`,
        "Running a test build"), use it on both phones through the R8 step 4 list, copy in
        the `.aab`, and report whether Apple's ITMS-90725 warning comes with the iOS upload.
        Check the `.aab` as in the findings' "How to check an Android bundle", including the
        R8 report, since native code changes.
     8. *2026-12-10: the bundle check passes, R8 now optimises, the `.ipa` is built with the iOS
        27.1 SDK and no ITMS-90725 came; the user's first pass on both phones went well, and
        the full R8 step 4 list passed on both, 2026-12-10. See the findings. Not merged yet:
        18.8.0 isn't in production, so the merge waits on the user (see "Watch for 18.8.0's
        promotion").*
        **Done when** the builds work on both phones, the bundle check passes, no ITMS-90725
        warning comes, and the findings record it; the cache stamp is bumped (`CLAUDE.md`);
        then the user merges.
   - **5b before the changes it informs.** What could run more smoothly, and what work the app
     does that it needn't: re-renders, recomputation, animations on the JavaScript thread
     rather than the UI thread. It gives the drawer and the restyle a budget, and a baseline
     to show the fixes help. Start with a reading of the code, which the container allows;
     measuring needs a device, so agree with the user what to measure and how (for example a
     development build with React's profiler) before relying on numbers. The ranked list
     goes in the findings, dated; then update the 5f row with what the user chose to fix.

     ***The review is written, 2026-12-17***: the findings' "The performance and animation
     review, stage 5b". It lists three faults and a time limit (F1 to F4), thirteen animations to
     judge (A1 to A13) and eight pieces of needless work (W1 to W8), with a budget for 5d and 5e
     and an order for 5f. **The user judged them on a phone the same day**: the review's "What the
     user decided". No development build is needed: render counts taken in Jest serve as the
     baseline.

     **Widened 2026-12-17, with the user**, who has noticed no jank but wants to improve
     animations that are ill-conceived, over the top or too subtle; for example, they find the
     swell on the menu tabs ugly. So 5b reviews taste as well as cost:
     1. **An inventory of every animation**: what triggers it, what moves, by how much, for
        how long, with what easing or spring, and on which thread. Judge each against
        platform norms (press feedback is roughly a 0.95 to 1.05 scale over 100 to 200 ms;
        transitions roughly 200 to 300 ms) and against each other, flagging the overblown,
        the too subtle and the inconsistent. About 15 files in `harpguru-core` use
        Reanimated: start from `grep -rln "withSpring\|withTiming\|Animated\." src`.
     2. **The user judges each on a phone**: keep, tone down, replace or remove. A session
        reads the code but can't watch it run, so say what each animation does in plain
        words the user can check against what they see.
     3. **Where the user is unsure, mock the variants side by side** on the design canvas in
        5c, where a web page can play them, so the choice is made by watching.

     The worked example, read 2026-12-17: `use-scale-and-callback-on-tap.ts` drives the menu
     tabs' swell. `menu-access-open.tsx` passes `inflation = 50` and `menu-access-close.tsx`
     passes 5. *Corrected in the review:* on screen that is 7 times the tab icon's resting size,
     since it is drawn inside a shrunken menu, and 5 times the close cross's; and Reanimated 4's
     default spring doesn't overshoot, as Reanimated 3's did. And the tap goes through React
     state on the JavaScript thread (`runOnJS(setIsTapped)`) before the spring starts: a
     re-render and a delay at the moment feedback should be immediate. So it is a taste finding
     and a performance one.

     **Measuring, agreed 2026-12-17.** Cheapest first: on Android, Developer options →
     "Profile HWUI rendering" → "On screen as bars" works on any build, test builds
     included, and shows frames over the 60 fps line. Only if the reading finds a re-render
     problem worth proving, a development build: the `development` profile is in `eas.json`,
     but `expo-dev-client` isn't installed, so adding it is a change of its own. The user is
     happy to run one and has used `expo start --tunnel` before, which reaches Metro in this
     container from the phone. **Not checked, and the user's worry:** whether React Native
     DevTools, whose profiler opens in a browser connected through Metro on port 8081, works
     from a devcontainer. The browser runs on the host, so the port must be forwarded and the
     DevTools page opened by hand rather than by Metro's `j`, which tries to start a browser
     inside the container. Check that before asking the user to rely on it.
   - **5f's first small release, begun 2026-12-17 on `178-first-fixes`**: F1, F2, F4, W1, and
     A1, A2 and A4 with W3, as the review's "What the user decided" lays out, cut as v19.1.0
     (`harpguru-core` 14.1.0). F4 was agreed the same day: no limit on how long a tap is held.
     The findings' "5f's first small release" says what changed and what the user checks on a
     phone. Its test build passed every check on both phones, 2026-12-18, and it **merged
     2026-12-18 as #199, tagged v19.1.0**, reaching open testing on both platforms. Unlike the
     rest of the redesign, it may be promoted to production on its own, the user's choice (see
     "5c, how to begin").
     The rest of 5f follows the review's order, each release on its own branch, so that a
     tested release merges as tested.
   - **5f.2 is parked, 2026-12-18, by the user's choice.** It was W2 with A5, A9 and A12. After
     5f.1 the app responds well on both phones; W2 rewrites how every cell decides its colour,
     which the quiz's answer checking also runs through, so it is the riskiest change left and
     would cost days the redesign wants. A5's shorter wait and F3's recount only matter because
     of W2, so they are parked with it. **What unparks it:** a tap that feels slow, or a phone
     measurement showing one (Android's "Profile HWUI rendering" bars). A9 (fix the late start
     only, chosen 2026-12-18) and A12 (a pressed state on the link dialogs' buttons) are small
     and don't need W2: **they stay parked with it** (the user, 2026-12-18, at the end of 5c). The brief that
     was written for 5f.2 stays here, for when it is unparked; begin it, as
     every stage, by recording the last merge and asking about production.

     The parked brief:

       1. **W2**: each cell selects only whether *its own* degree is pending or active, so a tap
          redraws only the cells whose note changed, the budget the review sets. The cell's
          logic is `harp-cell/hooks/use-tap-rerender-logic`: look again at the timer that
          returns a tapped cell to untapped, which the animation no longer needs. Prove it with
          render counts, extending `harp-guru-page.test.tsx` (it already counts cell renders)
          and the review's "How the counts were taken".
       2. **A5**, after W2: outside the quiz, shorten the one-second wait before the other cells
          change (`use-regular-flush-buffered-activity-toggles.ts`), and give them a brief colour
          fade. Propose the new wait to the user; nothing is agreed. **Leave the quiz's own
          timers alone** (`use-quiz-question-cycle.ts`): the user values that pause. The same
          wait also stops a half-entered scale being named (A7, `notify-of-scale.tsx`), so give
          the naming its own one-second wait.
       3. **A9: fix the late start only**, chosen 2026-12-18. Coming back to harp face 1 shows
          nothing for about the first 0.07 s; the page animation is in `harp-guru.tsx`. Don't
          slide both faces.
       4. **A12**: the link dialogs' buttons (`link-dialog.tsx`, React Native's `Pressable`) get a
          pressed state matching A1, a shrink to `pressedScale`.
       5. **F3**: count the hidden quiz's renders again after W2, as the review measured them
          (about 1,040 cell renders a minute before), and ask the user whether it still needs a
          fix.
       6. CHANGELOG entries in `harpguru-core`, `MINOR:`; cut early with `/cut-release` (v19.2.0
          expected). Record what was found in the findings, dated, and bump the learning
          companion's cache stamp. Then the user's test build on both phones, with a check list
          written in the findings as 5f.1's was, then the merge. PR title
          `Redesign 5f.2: …`. Comments follow the working rule: no pointers to W2 or A5 survive
          the PR.

   - ***Done 2026-12-18: 5c begun and its boards decided; see below.*** **5c, how to begin. Settled 2026-12-18 with the user**, then 5d and 5e, aiming for
     just after Christmas: the full redesign, not a narrowed piece of it.
     1. **On a branch off `master` such as `178-redesign-boards`**, first check that `master`
        records every merged PR (GitHub's API, `api.github.com/repos/js-jslog/harpguru/pulls?state=closed`):
        5f.1's merge, #199, is recorded; any later one is recorded here, as "Keeping the
        table" says. **Ask the user** whether 19.0.0 or a later release is in production, and
        if so what the Play Console's R8 recommendation names now, and whether 5f.1 was
        promoted on its own (below); record the answers in this item's dated notes above the
        stage table, and anything learned in the findings.
     2. Then 5c as its bullet below says. The boards live on the canvas, not in this repo, so
        the branch carries only records: what the boards settle goes in the findings, dated,
        and the PR, titled `Redesign 5c: …`, merges at the user's sign-off.

     **5f.1 may be promoted on its own** (the user, 2026-12-18): an exception to "Production is
     held", the user's step, in the background. Ask, don't assume.

   - **5c, design before code**, on the design canvas,
     <https://claude.ai/artifact/CnaqHKM1dGhLDvMybpe3Wv>, a private claude.ai artifact read
     and updated with the `claude-artifacts` tools (`list_files`, `read_file`, `publish_files`;
     slug `5f71d84a-b05e-4077-aae8-6e6d6b55c707`). Read it first: page "proposal" holds Phase B's boards (ending `B`),
     and "Three bolder directions" holds the restyle's starting points. Add a new page for the
     redesign rather than changing existing boards. At phone landscape sizes, the smallest
     first. Text that matters must read well on a small screen, or not be there; text that
     doesn't, such as the comb's hole numbers, may be small. The phone's own text size is
     **not** respected in this redesign (the user, 2026-12-08); designing to keep important
     text legible stands in for it for now. **5c ends with the user's sign-off** on the
     boards. **Also in 5c, from 5b:** play A7, A8 and A10 (the scale flash, the quiz question
     and the menu lists' movement) beside today's versions, for the user to choose.
   - ***Done 2026-12-18, on `178-redesign-boards`:*** the boards are drawn, and every choice is
     made and recorded in the findings' "The redesign's boards, stage 5c". The canvas page
     "Redesign: to build (5d, 5e)" holds only what is to be built. The user reviewed that
     page, and the PR, `Redesign 5c: the drawer, the menus and the restyle, designed`, merged
     2026-12-19 as #201.
   - ***Done 2026-12-19:*** *5d and 5e built and cut as v19.2.0; what was built, the decisions
     made alone and the check list for the test build are in the findings' "The redesign built,
     stages 5d and 5e". After a first look, the user decided on no chips: chosen items and the
     drawer's chosen choices go back to the half-height highlight (2026-12-19, decided on the
     canvas; same branch and version; reviewed against the boards and committed). Merged
     2026-12-20 as #202, recorded on `178-review-prompt`. Still to do: the widget's `/t/`, `/s/`
     and `/e/` pages at phone and sidebar sizes, after its deploy.*
     **5d and 5e are built together, in one unsupervised session** (the user, 2026-12-18): one
     branch off `master`, `178-redesign-build`, one release (v19.2.0 expected), one PR titled
     `Redesign 5d and 5e: the drawer, the menus and the harp face`. 5d's steps first, then 5e's.
     Where the briefs below say to ask the user, the session doesn't wait: it records "not asked,
     the session ran unsupervised" in the dated notes and goes on. Anything it can't settle from
     the findings it decides the least surprising way and lists, for the user, in the findings and
     the PR description. The user's test build on both phones, and the merge, follow as usual.
   - **5d, how to begin: the drawer and the menus.** The drawer is the first bullet of "App menus and
     readability", below, and the menus' restyle came out of drawing it. On a branch off `master`
     such as `178-drawer`:
     1. **Record and ask, as every stage does.** Check that `master` records every merged PR
        (GitHub's API, `api.github.com/repos/js-jslog/harpguru/pulls?state=closed`): set 5c's row to
        its merge, as "Keeping the table" says. Ask the user whether 19.1.0 or a later release is in
        production, and if so what the Play Console's R8 recommendation names now; record the
        answers in this item's dated notes.
     2. **Read the design.** The findings' "The redesign's boards, stage 5c" is the decision; the
        canvas page "Redesign: to build (5d, 5e)" shows it. Read the boards with the
        `claude-artifacts` tools: `list_files` on the canvas, then `read_file` for
        `project/BuildMenu*.dc.html` and `project/canvas.json`, whose notes on that page sum the
        decisions up. The slug is `5f71d84a-b05e-4077-aae8-6e6d6b55c707`; `read_artifact` doesn't
        serve it. Where the findings and a board differ, the findings win. Nothing in the design
        is left open: the user agreed the last points on 2026-12-18.
     3. **The tabs.** Five, not seven. `MenuTabDisplayMode`, `MenuTabFragmentation` and
        `MenuTabExperienceMode` go; one new menu, the drawer, takes the fourth place and its own
        `MenuStates` value. `MenuStashPosition` and the stash map in `use-menu-animation-values`
        drop to five places (two up, the middle, two down). `menuStashedScale` goes from 0.14 to
        0.18, and `menuStashedYOffsetFactor` is recomputed with it: today 0.335 ×
        `menuScaleTranslationFactor` (0.43) puts one tab 0.144 of the height below the next, just
        over a tab's 0.14; with 0.18 the factor is about 0.185 ÷ 0.41, or 0.45. Check the tabs are
        evenly spaced and centred.
     4. **The drawer.** A menu like the others, with one page and no arrows, laid out as the findings
        say. Its three pairs of choices do what the three toggles did: reuse their store updates
        (in each toggle's `utils` or `hooks` folder). Share moves in: `ShareSheet` and its open state leave
        `menu-of-scales`, which loses its third list (`use-share-title`, `use-share-items`).
     5. **The restyle of every menu**, in the shared components: `menu` (the opacity goes on the
        ground only), `option-label`, `option-value`, `option-item`, `option-break`, `option-list`,
        `option-stack-pointer` and `menu-access-close`. In the key and pozition menu a row becomes
        one chip across both columns. Today `OptionList` lays two columns out as separate items in
        a two-column `FlatList`, so a row needs one item holding both values. Its column headings
        replace `useLeftColumnLabel` and `useRightColumnLabel`. Every size is a step, or a sum of
        two non-adjacent steps, of the static sizes, as the findings' table gives them. Keep the
        menus' growth from their tab and the lists' slide from the right as they are.
     6. **From the review:** W5 (closed menus redraw their lists) and W8 (each tab computes its
        slide and scale twice) belong here. Hold 5b's budget: opening the drawer redraws no cells.
        `harp-guru-page.test.tsx` counts cell renders for opening a menu: add the drawer. It finds
        the second page's tabs with `UNSAFE_getAllByType(MenuAccessOpen).slice(7)`, which assumes
        seven tabs a page: with five it becomes `.slice(5)` (done, as `TABS_PER_PAGE`).
     7. **Check and release.** Snapshots will change widely: review them, don't just update them.
        `yarn lint`, `yarn tsc`, `yarn test`. CHANGELOG entries under `harpguru-core`'s and the
        app's Unreleased headings as the work happens. It's a visible change with no API break, so
        `MINOR:` unless an export changes. Cut early with `/cut-release` (v19.2.0 expected, 5f.2
        being parked). The widget doesn't draw
        the menus, but takes `harpguru-core`'s new version. Record what was built in the findings,
        dated, with a check list for the user's phones: each of the four menus opens, pages and
        closes; every choice takes effect; the drawer's three pairs and Share work; a quiz still
        runs; the tabs are where an existing user would look. Bump the learning companion's cache
        stamp. Then the user's test build on both phones, then the merge. PR title
        `Redesign 5d: …`. Production stays held (above). Comments follow the working rule: no
        pointers to 5d, W5 or W8 survive the PR.
   - **5e, how to begin: the restyle**, after 5d merges, on a branch such as `178-restyle`. It goes
     straight into the app, not the widget first (the user, 2026-12-08); its brief is "Restyle",
     below, as the findings' "The redesign's boards, stage 5c" settles it. Begin as 5d does
     (record the last merge, ask about production, read the findings and the `BuildFace` boards).
     The four details the boards show and valved bends were agreed on 2026-12-18 (the findings
     say how). The work is in `harpguru-core`:
     the cell's shape follows its interaction (bends round, overblows and overdraws squashed),
     with the touch area a full cell. Today's home-row container gets lighter, and the hole numbers
     quieter. Sizes are fractions of the cell, which is `dynamicSizes['8'] + dynamicSizes['5']`.
     The harp face is shared, so the widget gets the new look with the deploy that follows the
     merge: check its `/t/`, `/s/` and `/e/` pages at phone and sidebar sizes before merging, as
     well as the app on both phones. CHANGELOG, `/cut-release`, findings, cache stamp, test build,
     and the PR, `Redesign 5e: …`, as 5d.
   - **5g**: the user promotes the last of the redesign's releases to production. A session
     can draft the message to Ronnie, along "Partner strategy"'s lines; the user sends it.
     Then ask the user to decide item 6, and with it whether the app may ever send an
     anonymous request (item 3).
     Item 7, the review prompt, merges only after the promotion; the message to Ronnie may go
     on either side of it.
6. **Phase D's first half, then Phase C.** *Proposed 2026-11-29, not yet decided*: split
   Phase D (below), do its log-counting half before Phase C, so the monthly report exists
   when the numbers do, and the app telemetry later. Decide it with whether the app may ever
   send an anonymous request, which unparks item 3. Until the owner decides, ask which comes
   next rather than assuming either. Item 7 comes before both (the user, 2026-12-20).

7. **The in-app review prompt. Next, settled 2026-12-20 with the user, as a high priority.**
   Ships: an occasional, unobtrusive request for a store review, from the stores' own prompt.
   Branch `178-review-prompt`, which holds this plan; a new session builds it there. PR title
   `Review prompt: …`, release v19.3.0 expected (the tag and `app.json`'s version; each
   package keeps its own number, which `/cut-release` works out). Record progress, decisions
   and merges in dated notes under this item, and facts in the findings. This session builds
   item 7 only: 5g's Ronnie message and item 6's decision are not its work unless the user
   asks.

   **When it merges.** Build it now, while v19.2.0 goes through Play's testing and review and
   Apple's; **merge only once v19.2.0 is in production** in both stores (ask the user before
   merging). Merged earlier, v19.3.0 would replace v19.2.0 on Play's beta track, and whether
   a replaced release can still be promoted is not checked (item 5's notes, 2026-12-10), which
   could cost the redesign its pre-Christmas promotion. It changes nothing on screen, so
   item 5's production hold doesn't apply: promote it whenever the user is happy.

   **Decided with the user, 2026-12-20:**
   - **The stores' own prompt only**, never a panel of the app's: `requestReview` and nothing
     before it. No "Enjoying Harp Guru?" question first, and no "Rate us" button.
   - **By chance, at a good moment, not at launch**: a 1 in 50 chance each time someone has
     just got something out of the app. Candidate moments, and where they live in
     `packages/harpguru-core/src/components`:
     - closing a menu after changing something: `harp-guru-page/hooks/use-menus/use-menus.ts`
       toggles `MenuStates` and tracks no changes, so "changed something" means comparing the
       page's store at opening and closing. Which state counts, and whether the drawer counts
       as a menu, are to settle. Each page has its own store; either page's menus count.
     - answering quiz questions: `notify-of-quiz-question/hooks/use-quiz-question-cycle/`.
       A question moves to its answer on a timeout too, or straight after a wrong cell, so
       decide what counts (a question answered correctly, not one timed out, is the natural
       reading). A store sheet doesn't pause the quiz, so ask only between questions, or
       not in a quiz at all.
     - opening a setup link someone sent: `open-incoming-setup-link/open-incoming-setup-link.tsx`,
       after `onChoose`. That file is a learning-companion source.

     The session proposes which moments and what counts at each, with the least surprising as
     its default, and asks the user before building.
   - **Nothing stored.** The chance is a random number at the moment; no count, no flag. The
     one cost: a first-time user can be asked in their first minutes. If the user minds, a
     first-launch date kept on the phone only would fix it; it isn't against any locked
     decision (the widget's "no saved state" is the widget's), but ask before adding it.
   - **No "already reviewed" check, and no network check.** Neither store tells an app whether
     its user has reviewed, or whether the prompt showed, so neither can be built. The
     stores' own limits are what stop it bothering people; the chance saves their quota for
     good moments.

   **Decided with the user, 2026-12-21**, at the start of the build:
   - **The moments.** (1) **Any menu closing back to the bare harp face**: the covariant,
     layout and scales menus and the drawer, on either page, with no check of whether anything
     changed, which keeps it simple. Moving from one menu straight to another isn't a close.
     **Not in quiz mode**: closing a menu is what restarts the quiz, so the prompt would land
     on its first question. (2) **Opening a setup link into a harp face**, in the picker's
     `onChoose`. Choosing "open in browser", or dismissing the picker, doesn't count. The
     picker isn't a menu, so (1) doesn't cover it. (3) **Nothing in the quiz itself.**
   - **The test switch: yes.** It can come out again after the release, as its own small PR, or
     stay, since it can only reach test builds.
   - **This session builds it** after the research, unless the research turns up a surprise or
     its context runs long, in which case it hands over with this item as the brief.

   **2026-12-21: the platform facts are checked**: the findings' "The in-app review prompt:
   the platforms, the module and the test switch". All hold. Apple advises against asking "as
   the result of a user action", and its own sample waits a few seconds on a calm screen. That
   was taken to the user before building on the moments as decided.

   **Decided with the user, 2026-12-21, after the research:**
   - **A short pause**: a good moment that wins the chance asks after 3 seconds undisturbed,
     as Apple's sample does, and anything starting in that time (a menu opening, a setup link
     arriving) cancels it.
   - **No test switch** after all, replacing the earlier yes: at 1 in 50, Android's internal
     track, which doesn't enforce Play's quota, shows it often enough, and iOS can't be seen
     before production whatever is built. Nothing in `eas.json` or the workflows changes.

   **Decided with the user, 2026-12-21, after a review of the branch:**
   - **The pause is 1 second, not 3**, replacing the above. Someone who does nothing may still be
     using the app: the time they least want interrupting is once the harp is set up and they are
     playing it. The best moment is after the menu closes and before they settle in. So a tap on
     the harp face needn't cancel it. This departs further from Apple's sample, which is advice,
     not a rule.
   - **Never over an open menu**, on either page: checked when the pause ends.

   **2026-12-21: built** on `178-review-prompt` (`0ef705cc`); the findings' section says how,
   and how to see it in a test build. Cut as **v19.3.0** (`harpguru-core` 14.3.0, the app
   12.2.0), 2026-12-21. Left: the user's test build on both phones, Play's data safety form (the
   user's to decide; see the findings), then the merge. **v19.2.0 was in production in both
   stores by the end of 2026-12-21**, so the merge needn't wait for anything else.

   **Checked 2026-12-21; the original wording, kept for the record: the platform facts behind
   those decisions**, which came from memory in planning. Verify each in Apple's and Google's
   documentation, and record it, dated, in the findings: Apple's App Review Guideline 5.6.1 (the
   provided API only); Apple showing the prompt at most three times in 365 days; Play's quota,
   and its API returning nothing about whether the prompt showed; Google's advice against a
   question first or a button; what each does offline; and how each can be tested (Apple: always
   shown in development builds, never in TestFlight; Play: only in a build installed from Play,
   such as the internal test track or internal app sharing). If any is wrong, bring it to the
   user before building on it.

   **How to begin**, on `178-review-prompt`. If `master` has moved, merge it in rather than
   rebasing, since the branch is already pushed:
   1. **Record and ask**, as item 5's stages do: record any merge since #202, and ask whether
      v19.2.0 is in production yet.
   2. **The module.** Most likely Expo's `expo-store-review`. Check its support for Expo 58:
      `npx expo install expo-store-review`, run in `apps/harpguru-expo-boilerplate` (or in
      `packages/harpguru-core`, if step 3 puts it there), picks the matching version. Check
      that it needs no config plugin or native setup beyond the dependency. A new native
      module means the next test build is its first real check.
   3. **Where it lives.** The moments are in `harpguru-core`; the widget must never ask, nor
      carry the module. Today the app's `App.tsx` mounts `<HarpGuru />` with no props, and the
      widget imports only from `harpguru-core/standalone` (`packages/harpguru-core/standalone.ts`:
      the harp face, colours and the
      privacy link), never `HarpGuru` or its menus. Two ways: the app passes the request in,
      as a new optional prop on `HarpGuru` (added, nothing broken, so still `MINOR:`), with
      the dependency in the app and none in `harpguru-core`; or
      `harpguru-core` takes the dependency, kept out of everything `standalone` exports, and
      checks `isAvailableAsync`. Either way the widget's build and tests must still pass
      unchanged. Record the choice in the findings. Note that the root `yarn test` runs
      nothing in `apps/harpguru-expo-boilerplate` (the app's own `test` is
      `jest --watchAll`), so keep the logic, the chance and the moments, in `harpguru-core`,
      where it is tested, and the app's part to the one call.
   4. **Build it**, with the chance behind a function a test can control, and tests that it
      asks about 1 time in 50 at each chosen moment, never elsewhere, and never in the widget.
      **Seeing it on a phone:** at 1 in 50, and within the stores' limits, a test build will
      almost never show it. iOS test builds go to TestFlight, which never shows it; Android's
      go to Play's internal track (`test-build.yml`, `--auto-submit-with-profile internal`),
      which can. Ask the user whether to add a switch that asks every time in test builds
      only, or to accept that the prompt is first seen in production. Say what the switch
      costs before they choose: test builds use the release's own build profile
      (`test-build.yml` runs `--profile production`; only the submit profile differs), so
      nothing tells a test build apart today. The switch needs a build-time variable that
      `test-build.yml` sets and `release.yml` doesn't, or a new EAS build profile; both
      workflows are learning-companion sources, and `docs/release-pipeline.md` would record
      it. The switch is the default to propose.
   5. **Privacy.** Nothing the app's code sends changes, since the prompt is the store's. Check
      that the app's privacy policy, Play's data safety form and Apple's privacy labels need
      nothing; record the answer.
   6. **Check and release.** `yarn lint`, `yarn tsc`, `yarn test`; CHANGELOG entries under
      `harpguru-core`'s and the app's Unreleased headings, `MINOR:`; `/cut-release`; findings,
      dated; the learning companion's cache stamp; the user's test build on both phones
      (`docs/release-pipeline.md`, "Running a test build"; expect no prompt in TestFlight);
      the widget's pages shouldn't change, so its CHANGELOG follows whatever `/cut-release`
      says for a new `harpguru-core` version;
      then, once v19.2.0 is in production, the merge. Comments follow the working rule: no
      pointer to item 7 survives the PR.

Smaller things to keep in view:

- The Console's two recommendations, not requirements: "deprecated APIs or parameters for
  edge-to-edge", whose source is unchecked, and "remove resizability and orientation
  restrictions", which is the deliberate `"orientation": "landscape"`. Neither is planned.
  *2026-12-16: the orientation one no longer shows, and R8's recommendation joins the
  edge-to-edge one.*
- R8 resource shrinking, the one part of the Console's R8 recommendation that 19.0.0 doesn't
  bring: `enableShrinkResourcesInReleaseBuilds: true` in `app.json`, with its own test build.
  A recommendation, no deadline. See the findings' "18.8.0 in production clears the DEX
  warning".
- A copied `/s/web` address never opens the app: see the findings doc's "Also open". A
  widget fix, best before teachers start copying addresses from browsers.
- Harmonic minor's draw 6 and 10 want checking before the tuning gets a page.
- Retake the ICO's fee self-assessment before anything earns money.
- The iOS signing credentials expire on 2027-11-28: `docs/release-pipeline.md`, "iOS
  signing: what CI can't do".
- A failed EAS submission at release passes silently: `release.yml` finishes green, and
  `beta-review.yml` times out after 90 minutes saying to re-run, which can't help. Its message
  could point at the EAS submission. Seen once, on 18.8.0; not worth a PR yet, by the user's
  judgement on 2026-12-10.
- Deferred until something needs them: the app's own paste or scan accepting `/s/web`, and
  more than two harp faces.

### R8 and Play's DEX optimisation warning · small · this repo

Ships: nothing a user sees; keeps the app's standing on Google Play. Found 2026-11-29 and kept
apart from the 16 KB fix, with the user, so that each release changes one thing in the
Android build. It follows item 2's v18.7.0 and comes before item 3, the creator tag (settled
with the user on 2026-11-30).

Android vitals, against 18.4.0 (version code 38) on 2026-11-29: "DEX code optimisation is
below our threshold … Obfuscation (1%) … Percentages under 25% in any category of your app
may impact your visibility and publishing capabilities on Google Play … optimise your app by
the deadline." The cause: release builds don't run R8, Android's shrinker and obfuscator,
because nothing turns it on. `app.json` has no `expo-build-properties` plugin, and Expo
generates the Android project at build time, so there is no Gradle file in the repo to read.

How to start, on a branch off `master` once v18.7.0 has merged, such as `178-r8`. *Begun
2026-12-07 on `178-r8`: steps 1 and 2 are done, and the version is cut as v18.8.0, with
#193's `harpstrata` fix alongside; see the findings' "R8, and what 18.7.0 in production
showed, 2026-12-07". Step 4's test build runs before the PR merges: the user first chose
to skip it and test in open testing, then, the same day, chose the test build, since a
failure in open testing would cost a version. Steps 4 and 5 are done, 2026-12-08: the
test build works on Android, and its bundle shows R8 shrank and obfuscated the code but
didn't optimise it; see the findings' R8 section. Merged 2026-12-08 as #194; what's left is step 7, the user watching Android vitals.*

1. ***Done: the deadline is February 2027, and the warning shows against 18.7.0.*** **Ask
   the user** for the deadline's date (the issue's "Learn more" in Android vitals may
   give it) and whether the warning still shows against the newest version code.
2. ***Done: `enableMinifyInReleaseBuilds` only; resource shrinking stays off.*** **Turn R8
   on** with the `expo-build-properties` config plugin, installed with
   `npx expo install expo-build-properties` so its version matches Expo 57, and listed in
   `app.json`'s `plugins`. The setting is believed to be `android.enableMinifyInReleaseBuilds:
   true`, with `enableShrinkResourcesInReleaseBuilds` beside it and `extraProguardRules` for
   anything R8 breaks. That is from memory: check the names in Expo 57's
   `expo-build-properties` documentation before relying on them. An app CHANGELOG entry,
   `MINOR:`.
3. **The risk is code found by reflection**, which R8 renames or removes. React Native,
   Hermes and the Expo modules ship their own keep rules, so most of the app should be fine.
   What breaks shows up only at run time, as a crash at start or a feature that does
   nothing.
4. ***Done, 2026-12-08: passed on Android.*** **Cut the version first, then a test
   build** (as item 2's step 4 says, and `docs/release-pipeline.md`, "Running a test
   build"), before the PR merges. Android is what matters, since R8 doesn't touch iOS.
   Install it from Play's internal track and check, on a device:
   - the app starts, from cold, and again after being closed;
   - both harp faces show and respond;
   - every menu opens, and a change made in each takes effect;
   - a quiz runs to the end;
   - the share sheet opens and shows its QR code;
   - a `/s/` link opens the app at the shared setup, which also tests #193's fix.

   Something that does nothing, or a crash, is R8's likely signature: stop, and add a keep
   rule through `extraProguardRules` rather than merging. Only a pass merges the PR.
5. ***Done, 2026-12-08: about 7.8 MB of `.dex`, and a mapping file; optimisation off.***
   **Check the bundle.** Its native libraries, as in the findings' "How to check an Android
   bundle", to be sure nothing regressed. Then its code:
   `unzip -l <aab> | grep -E 'base/dex/classes|obfuscation'`, and R8's own report of what it
   did, `unzip -p <aab> BUNDLE-METADATA/com.android.tools/r8.json`. Expected, unverified: the
   `.dex` files are much smaller than 18.7.0's, the baseline in the findings (about
   21.5 MB), and a mapping file appears under
   `BUNDLE-METADATA/com.android.tools.build.obfuscation/`, which Play uses to de-obfuscate
   crash reports. 18.6.0's bundle has none; 18.7.0's wasn't checked for one.
6. **Record it** in the findings, dated, and bump the learning companion's cache stamp.
7. *2026-12-09: Expo 58, stage 5a, builds with `proguard-android-optimize.txt`, so R8 will
   optimise from v19.0.0; see the findings' "Expo 57 to 58". Watch which release clears the
   warning.* **What clears the warning isn't known**: whether a build with R8 on any track is enough,
   or only one in production. Ask the user to watch Android vitals after the release and
   after its promotion, and record which one cleared it.* **2026-12-16: cleared by 18.8.0 in
   production**, without optimisation; the user looked only after promotion. A
   recommendation remains, not a requirement: optimisation, resource shrinking and Android
   Gradle plug-in 9. 19.0.0 brings optimisation and plug-in 9.2.1; resource shrinking is
   under "Smaller things to keep in view".*

### The iOS 27 SDK for App Store uploads · small · this repo

Ships: nothing a user sees; keeps iOS uploads possible. Found 2026-12-08, from Apple's
ITMS-90725 warning on 18.8.0: from April 2027, uploads must be built with the iOS 27 SDK
(Xcode 27) or later, and 18.8.0 was built with iOS 26.5. See the findings' "Apple's iOS 27
SDK notice, 2026-12-08". *Placed 2026-12-08: the Expo upgrade, "After Phase B" stage 5a,
is expected to cover it; what follows is what 5a checks.* Due after R8's February deadline and
before Apple's April one.

What to find out first, none of it checked yet:

1. **Which Xcode EAS uses.** `eas.json` names no build `image`, so EAS uses its default for
   Expo 57. Read EAS's build server infrastructure page for the images it offers and the
   Xcode in each, and the build log of 18.8.0's iOS build, which names its image.
2. **Whether Expo 57 supports Xcode 27**, or whether it takes a newer Expo SDK, which would
   be a larger piece of work, like the Expo 57 upgrade for v17.0.0.
3. **The change itself**, if Expo 57 is enough: an `ios.image` in `eas.json`'s `production`
   profile, which `test-build.yml` and `release.yml` both use. Then a test build on iOS,
   used on a device, and a check that Apple's warning doesn't come back.

*Checked 2026-12-09: SDK 58's default EAS image is `macos-tahoe-26.6-xcode-27.1`, so 5a needs
no `ios.image`; what is left is the test build's upload arriving without ITMS-90725.*
*Since 2026-12-08 the Expo 58 upgrade, stage 5a, answers this: if SDK 58's default EAS image
carries Xcode 27, nothing more is needed; if not, set an explicit `ios.image` that does, in
`apps/harpguru-expo-boilerplate/eas.json`'s `production` profile, as part of 5a.*

### App menus and readability · unestimated · this repo

Ships: an app that is easier to find your way around and easier to read, for an audience
with many older users. Added 2026-11-29; the menu idea is the user's, from 2026-11-12.
*Scheduled 2026-12-08 as "After Phase B" item 5: the drawer is stage 5d and the review 5b.
Respecting the phone's text size is left out of that redesign, by the user's choice; it stays
here for later.*

- **Gather the three yellow tabs into one drawer.** The right edge holds seven tabs at 0.14
  of the screen height each, so it is full: share went into the scales menu as a third
  page because an eighth tab was too much risk for existing users. The user's idea: the
  three yellow tabs become one tab that pulls out like a drawer, and share moves into it. *Drawn and
  decided in 5c, 2026-12-18: the "yellow tabs" are the three gold toggles, and the drawer is a
  full-screen menu like the others, which are restyled with it. See the findings' "The redesign's
  boards, stage 5c". Built in 5d, 2026-12-19, as v19.2.0: see the findings' "The redesign
  built, stages 5d and 5e".*
- **Respect the phone's own text size.** The app turns it off everywhere
  (`TextWithoutOSScale`, `allowFontScaling={false}`), so turning text up on the phone does
  nothing in Harp Guru. The harp face and menus are sized to fit the screen exactly, so this
  is a design job, not a flag; the link dialogs have room to start with.
- **A review of the animations and of efficiency**, before or alongside the menu work: where
  animations could run more smoothly, and where the app does work it needn't, such as
  re-rendering or recomputing more than a change requires. A review first, ranked, then
  changes; nothing is known to be wrong today.
- The Restyle experiments below are judged on readability as well as impact, so the two
  stages inform each other.

### Restyle — The harp face's new look · unestimated · this repo

Ships: a harp face with more impact in less space, in the widget and the app alike.

*Scheduled 2026-12-08 as "After Phase B" stage 5e, straight into the app rather than the
widget first; the bullets below are its brief.* Originally: not before Phase B is live, possibly
not until the rest of the plan was done. Phase B's pages
are built usable first and dramatic later, so nothing here blocks a working website. Added
2026-11-10, with the user; the starting points are on the design canvas
(<https://claude.ai/artifact/CnaqHKM1dGhLDvMybpe3Wv>, "Three bolder directions"; a private
claude.ai artifact, read with the `claude-artifacts` tools' `list_files` and `read_file`).

- **Bends and overblows as smaller, circular cells**, *overblows changed in 5c, 2026-12-18: bends
  round, overblows and overdraws a half-height cell; see the findings' "The redesign's boards,
  stage 5c"*, wherever the harp face is drawn,
  distinct at a glance from the blow and draw notes. Larger than the canvas's first
  attempt, which made them too small to read.
- ~~**A brass comb through the middle in place of the grey home-row containers.**~~ *Rejected
  2026-12-18 in 5c: off the palette, and loud where the numbers should be quiet. The home-row
  containers stay, lighter, and overblows become a squashed cell; see the findings' "The
  redesign's boards, stage 5c".*
- *Superseded 2026-12-08: straight into the app.* **An experiment, not a commitment.** Tried in the widget first, judged on readability at
  phone and sidebar sizes, then brought to the app. Both draw the harp face from
  `harpguru-core`, so adopting it there is an app release.
- A display font, if one is adopted, is served from `/w/` with the bundle: the pages' content
  security policy allows fonts only from harpguru.com itself.

### Phase C — The tuning workbench · ~24 hrs · both repos

Ships: the most requested feature.

- **Widen the `TuningIds` identifier first.** See the findings doc — this is the one real
  app-side refactor and everything downstream depends on it.
- Creator UI, reusing `harpparts` and the existing `is-hole-valid` and
  `get-hole-array-error-messages` helpers. The hard validation logic is already written.
- Versioned JSON Schema for the tuning document; validation in the API. **This is where the
  request/response-with-a-datastore shape lands**: tuning documents are stored in DynamoDB
  behind API Gateway. It is also the first public, anonymous write, so WAF and throttling
  arrive here.
- Publication pipeline in Step Functions: submit → validate → **hold on `waitForTaskToken`**
  for approval → render a preview card → regenerate affected pages → invalidate the CDN.
  A workflow paused on human latency bills nothing while it waits, and the alternative is a
  hand-rolled status column plus a poller.
- Ownership without accounts: an edit token in browser local storage. No identity
  infrastructure at this stage.
- Publishing targets the read surfaces built in Phase B; nothing new is designed here.

AWS: API Gateway · DynamoDB · WAF · Step Functions · EventBridge · S3 events · SQS + DLQ · Lambda · CloudFront invalidation

### Phase D — Anonymous demand signal · ~18 hrs · mostly `harpguru-cloud`

Ships: a monthly report worth putting in front of Hohner. **Sit SAA around here.**

*Proposed 2026-11-29, not yet decided: split this phase in two.* **D1** counts what the
request logs already hold, setup and tuning views, embeds per partner, the country, and a
creator tag's links once it exists, with Glue and Athena over the log bucket and the
scheduled report. It is small, it is core SAA material, and it produces the report.
**D2** is the opt-in telemetry from the app: a network path from an app whose promise is that
it needs none, a privacy-label change, and Firehose. D1 would come before Phase C, D2 after.

- Opt-in, aggregate, unlinkable telemetry: which tunings, keys and pozitions are studied;
  which setup links are opened and where; which tunings people invent.
- Firehose → S3 → Glue → Athena. Batch, not streaming — the cheap shape and the right one.
- Monthly report generation on a schedule, delivered by SES.
- Geo-aware Hohner affiliate links: **CloudFront Functions**, not Lambda@Edge, using the
  `CloudFront-Viewer-Country` header. Faster, and a fraction of the cost.
- Privacy-label declaration and privacy policy copy. *The app's policy, served from
  `apps/harpguru-expo-boilerplate/assets/privacy-policy.md` to the store listings, was
  rewritten on 2026-11-29 to say the app collects nothing. App telemetry would make that
  untrue, so it changes again before any telemetry ships.*
- **A privacy notice for harpguru.com, which shouldn't wait for the rest of this phase.**
  *Done 2026-11-27, ahead of the phase: `https://harpguru.com/privacy`, and the logs no longer
  record IP addresses. See the findings doc's "Phase B step 5". The ICO's fee self-assessment
  said no fee is due while nothing earns money: retake it before the affiliate links. What
  follows is the bullet as raised, kept for its reasoning: the logs no longer hold IP
  addresses, cookies were never in them (left out at step 3), and the notice is published.*
  Raised 2026-11-17. The CloudFront request logs (Phase B step 3) have recorded every page
  view since the first widget deploy on 2026-11-11, each with the viewer's IP address, user
  agent and full URL, and they are kept for 90 days. An IP address is personal data under
  UK GDPR, so these logs are not the "anonymous and unlinkable" signal described under
  "Non-obvious conclusions": they are personal data, held for a stated purpose, which
  this phase makes counting views. Nothing on the site says so yet.
  - The app's share button, from v18.6.0, sends visitors to `/s/` and `/s/web`, so the
    number of people in those logs starts growing with that release.
  - The notice needs to say what is logged, why, for how long and on what lawful basis
    (most likely legitimate interests, for security and aggregate counts), and who to
    contact. A short page at the apex, linked from the pages' chrome, is enough. It is
    copy and a link, not a compliance programme.
  - Worth deciding alongside it: whether the logs need IP addresses, or cookies, at all.
    Phase D's counts need the path, the query, `x-host-header` and `c-country`, not who
    asked. The logs are standard logging v2, whose delivery picks its fields from 70
    allowed ones (see the findings doc's "Phase B step 3 facts"), so `c-ip` and
    `cs(Cookie)`, which is a default field, can be left out at source. That's a change in
    harpguru-cloud. Less personal data in the logs makes the notice shorter and the
    lawful basis easier to argue. CloudFront fills in `c-country` itself, so leaving out
    the IP address keeps the country counts.
  - The app's store privacy answers are unaffected: the app sends nothing itself, and
    sharing goes through the system share sheet only when the user taps it. This is about
    the website.
  - Not legal advice: check the wording against the ICO's guidance before publishing.

AWS: Kinesis Firehose · S3 · Glue · Athena · QuickSight · EventBridge Scheduler · SES

### Phase E — Verified publishers · ~16 hrs · `harpguru-cloud`

Ships: a console Hohner and Ronnie can log into.

*Proposed 2026-11-29, not yet decided: start this phase only once Ronnie or Hohner engage.*
Federating a partner's identity provider needs a real second organisation, and a console
nobody logs into teaches less than hardening what exists. If neither engages, the Security
Specialty material comes from elsewhere: KMS, the WAF that arrives with Phase C, the
Well-Architected Review.

- Cognito user pool, **invitation only, no self-service signup**, MFA mandatory.
- Groups and claims; pre-token-generation Lambda.
- **Federate a partner IdP** — Hohner almost certainly run Microsoft 365 — over SAML or
  OIDC. The standout exercise: a real B2B pattern that cannot be practised convincingly on
  a toy project, because it needs a genuine second organisation.
- Application-level authorization. "Hohner may edit tunings owned by Hohner" is not
  expressible in an IAM policy; consider Verified Permissions / Cedar.
- Publisher dashboard: setup-link opens, geography, tunings studied. **The same data serves
  Hohner's attribution and Ronnie's motivation** — one feature, two audiences. A
  self-describing URL says what was shared, not who shared it, so counting a publisher's own
  links needs an optional creator tag in the URL; links without one keep working. *Brought
  forward on 2026-11-29 to after Phase B: see "After Phase B", item 3, which follows the
  16 KB fix and R8. The dashboard
  reads it here.*
- Audit log of who published what, when.

The app learns nothing from this beyond a `verified` boolean on a fetched document.

AWS: Cognito · SAML/OIDC federation · JWT authorizers · KMS · Verified Permissions

### Phase F — Harden and migrate · ~25 hrs+ · `harpguru-cloud`

Ships: nothing user-visible. Exists for the DevOps certificate and for operational
confidence in a system partners now depend on.

- Rewrite the tunings API in **Java on ECS Fargate** behind an unchanged contract; blue/green
  cutover; delete the Lambda version. Java exposure, VPC design and a real rollback story,
  with the existing tests as the safety net and zero duplicated logic.
- **Design the VPC NAT-free**, using interface endpoints. Simultaneously the largest cost
  saving available and a design decision the exam asks about.
- GitHub Actions federated to IAM via OIDC for `harpguru-cloud`'s own deploys. The provider
  arrives in Phase B, for this repo's widget deploys.
- X-Ray end to end; CloudWatch dashboards and alarms; Logs Insights.
- CodePipeline / CodeDeploy with canary deployment.

AWS: CodePipeline · GitHub OIDC · ECS Fargate · ALB · VPC endpoints · X-Ray · CloudWatch · Config

---

## Off the critical path

Cheap, high value, deliberately unscheduled. Drop into any blocked week.

- **Well-Architected Review** of the live workload. The AWS tool is free, it takes an
  evening, it is directly SAA-relevant, and it produces something to talk about. Best after
  Phase C, when there is enough system to review.
- **DR drill** — redeploy into a second region from IaC and backups, verify it serves, tear
  it down the same day. The best story in an architecture interview.
- **Public domain API** — a thin Lambda over the harp-matrix logic with API Gateway usage
  plans, keys and caching. Useful to other harmonica tool builders; nothing is rewritten.
- **Terraform labs** — EKS, Transit Gateway, multi-region. Things the product will never
  need. Same-day teardown.

## Where the money leaks

Everything through Phase D should sit in low single-digit pounds per month.

| Service           | Why it bites                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| NAT Gateway       | ~£25/mo. Only relevant from Phase F. Design around it with VPC interface endpoints from the start rather than retrofitting. |
| EKS control plane | ~£60/mo. Labs only, same-day teardown.                                                                                      |
| OpenSearch        | The obvious-looking answer once there are tunings to browse, and the wrong one at this scale. Use a static index or Athena. |
| QuickSight        | Per-author monthly pricing that does not stop when you stop looking. Consider a rendered report before a live dashboard.    |

Also: **`runcontainer.ps1 destructive` and `purge` destroy the workspace volume**, taking
local Terraform state with it and orphaning paid resources. Destroy infrastructure first,
or use an S3 backend. CDK is safe here because CloudFormation holds state server-side.

## Partner strategy

*Found 2026-12-23 (the user): the last direct exchange with Ronnie was by email in 2022, after
the PentaHarp promotional videos he started. It was friendly; he said he would keep
recommending the app. The owner had said then that he wanted Harp Guru to become more of a
teaching aid, which the 2026-12-23 message followed up (item 5's notes).*

**Ronnie before Hohner, because his is the warmer of two cold contacts.** He is an advocate,
the interaction was direct, and the conversation costs nothing to restart. Hohner is colder
— not closed, but far enough back that a pitch arriving on its own would be starting from
nothing. Arriving with their own ambassador as the reference case is a different proposition
entirely.

**The setup link is what gets shown to him.** If the feature lands with Ronnie, the argument
to Hohner follows from it: a harp face that demonstrates a novel tuning in two seconds is a
manufacturer's problem solved, and their ambassador using it is the evidence. Other routes
to Hohner may exist, but this is the primary one and the plan should be sequenced as though
it is the only one.

When that message goes out, lead with what he gets rather than what we get: because a setup
link falls back to a working harp face rather than a store page, **his links work for his
whole audience** — desktop viewers, and people who have never installed the app. He is not
handing students an advert. That the attribution numbers then count his entire reach is the
part that matters to us, and it lands better as a consequence than as the pitch. Counting
*his* links apart from everyone else's needs the creator tag, brought forward on 2026-11-29 to
"After Phase B", item 3, which was parked on 2026-12-08 until opens in the app can be counted
too; until it exists, the numbers are for setups, not people.

**Approach Hohner during Phase D, with a report in hand rather than an idea.** An idea asks
them to imagine something; a working feature with three months of numbers asks them to make
a decision, which is far easier to get. There is no live introduction here to spend
carelessly — there is a lapsed one to revive, and reviving it through Ronnie is worth more
than reviving it cold. A premature approach spends the chance of doing it the better way.

## Open questions

- Should the `harpguru-cloud` fork share the `~/.aws` credential volume with
  `devcontainer-aws-base`, or have its own? **Taken as separate when the fork was created
  on 2026-09-25**, on the default this question recorded: isolation is the cheaper mistake
  to undo, since separating later means untangling credentials while sharing later is a
  volume rename. Verified empty in the new container, so the rename took.

  It stays here rather than moving to the settled list, because it was answered by a
  default rather than by knowing. The reason it was open — that it needs more AWS
  familiarity than existed — still holds, and once SSO sessions are a daily reality the
  convenience of sharing may turn out to be worth having. Revisit with a reason, not in
  passing.

- **Should the app hold more than two harp faces?** Raised 2026-11-07. A lesson of several
  setups works better in browser tabs than in an app that shuffles through two, and the
  user with the app should never be worse off. The store is already one instance per harp
  face, so three or more is mostly a UI question: shuffling through stops scaling past two.
  Not a Phase B blocker, since the open-in-browser choice covers the lesson case, but the
  harp-face picker that opens a link should be built to list any number.

### Settled since writing

- **Where does this roadmap live once `harpguru-cloud` exists?** Here, canonically, and
  nowhere else. `harpguru-cloud` carries a short orientation file pointing at the public
  GitHub URL rather than a copy. Two copies of a directing document drift, and the loser is
  whichever reader does not know theirs is stale. It also removes any need to copy findings
  back: work done in the cloud repo that establishes a fact commits that fact *here*, to the
  findings doc, where there is one history to check. This is consistent with the repo split
  — `harpguru-cloud` holds no domain content, and the roadmap is about the product.
  Settled 2026-09-23.
- **Is the Hohner relationship warm enough to act on in roughly six months?** No. Both
  contacts have gone cold with time — Hohner more so than Ronnie, whose interaction was more
  direct. Neither is a closed door, but the plan previously described an *existing*
  relationship with Hohner, which overstated it; that is corrected at source in "The two
  goals" and in the partner strategy. Ronnie is the entry point, the setup-link feature is
  what gets shown to him, and the manufacture-and-brand argument to Hohner follows from his
  response. Settled 2026-09-23.
- **Does the widget need a scale selector?** No, and the frozen scope stands. But a setup
  link carries a scale, so the widget must show the one it is handed: a flash and the
  scale's name is sufficient. Display, never a control — and `notify-of-scale` and
  `notification-flash` already exist in `harpguru-core`, so this is reuse rather than new
  UI. Settled 2026-09-23.
- **Does the widget drive the full `harpguru-core` store, or do the harp face components get
  decoupled to take props? And how should the harp face be exposed?** The store, and as one
  composed component. This was the largest single risk to Phase B's estimate, and the
  verification retired it: the app already runs independent store instances, the harp face
  reads 13 of 26 fields and writes one, and the derivation from `activeHarpStrata` is
  already a component. Settled 2026-09-23; the reasoning is under "Where the new code goes"
  and the evidence in the findings doc.
- **Does the harp face look right in a browser, and do the gestures work under a mouse?**
  Yes to both. This was the last thing that could have invalidated Phases B and C, and it
  did not. The spike ran on
  2026-09-23 against `master` at `bafbd03e`: the harp face renders well and cells respond
  to clicks. The one failure — menu scrolling — is outside the widget's frozen scope. See
  the findings doc for the mechanism.
- **Does a new `apps/` workspace need its own release cadence and CHANGELOG?** Not for
  versioning. The premise this was asked under — that every package moves together at a
  tag, by hand — no longer holds. `/cut-release` does the arithmetic across the monorepo
  and merging a new `expo.version` to `master` does the tagging, so a new workspace joins
  the existing cadence at no extra cost. **Deployment is a separate question and stays
  open:** the release workflow reacts to `expo.version` and drives store submission only,
  so what triggers a widget deploy is a Phase B design decision rather than a
  release-process one. Settled 2026-09-22; see `docs/release-pipeline.md`. The deploy
  question was settled 2026-11-09: any push to `master` that can change a page deploys it
  (`.github/workflows/deploy-widget.yml`).
- **How does a teacher make a setup link, and does it need a datastore?** In the app, with
  a share button, and no datastore: **a setup link is a self-describing URL**, built and
  drawn as a QR code on the device. Neither the roadmap nor the original discussion had said
  where links were made; Phase B listed only a fetch client. Teachers' experience is central
  to the product, so creation has to be free of friction, and identity remains for partners
  only. Short codes in DynamoDB were weighed and dropped. What they would have added: a
  count of opens inside the app, which would cost a network round trip on every open and is
  Phase D's opt-in telemetry's job; telling teachers apart, which an optional creator tag
  does (planned for Phase E, brought forward on 2026-11-29 to "After Phase B", item 3); and a
  smaller QR code, which is negligible. What dropping them gains: the app never writes, so
  "unauthenticated reads only" holds untouched; links work offline; and
  Phase B has no public write to defend, so WAF and the datastore move to Phase C, where
  tuning documents need both. Settled 2026-11-07, with the user.
- **Which page gets which controls?** Configuration and cell interaction never share a page;
  the table is under "Locked decisions". Together on one page, choosing a setup and then
  playing across it is the app's core loop, free in a browser: that is what would cannibalise
  it. Apart, each page does only its own job: a lesson is a fixed setup to play across, a
  tuning page is a reference for seeing how a layout moves across its pozitions, and an embed
  is a partner's fixed demonstration. Every page is public, so a control withheld from one
  page but present on another protects nothing: a control is withheld only where it does not
  serve the page's purpose. Hand-edited URLs are accepted rather than obfuscated against.
  `/t/` validates its parameters against its own short option lists, so its URLs can be shared
  for conversations about tunings without becoming a way round its limits. Settled
  2026-11-07, with the user.
- **What happens when a setup link is opened on a phone with the app?** The app opens and
  asks where the setup goes: harp face 1, harp face 2, or the browser. App first, rather than
  a web page offering an "open in the app" button, because a page cannot tell whether the
  app is installed and iOS will not open an app from a link to the page's own domain. Settled
  2026-11-07, with the user. Excluding the open-in-browser marker from Android's link rules
  by query parameter is unverified; a path marker is the fallback. (Settled by the next
  entry.)
- **What is the open-in-browser marker?** The path `/s/web`. Excluding a query parameter
  from Android's link rules works only on Android 15 and later, so a path it is. Setup links
  are always `/s/?…`, the intent filter and the AASA file are to claim the path `/s/` exactly, and
  `/s/web?…` falls outside both. CloudFront already serves it from the setup shell, so
  `harpguru-cloud` changes only the AASA file. Settled 2026-11-09, with the user; the detail
  is in the findings doc.
- **What is the URL format?** Short keys with readable values, shared by every page: `t`
  tuning slug, `k` harp key, `p` pozition, `d` active degrees, `s` named scale, `m` display,
  `v` valving. Slugs come from frozen tables, never from display names. Read leniently,
  written canonically, and only ever extended. Settled 2026-11-09, with the user; the table
  is in the findings doc.
- **What does `/t/` let you change?** Less than the roadmap first said. The page is for
  understanding a tuning, not configuring one, so it shows a C harp and offers a preset per
  pozition the tuning is designed for, each carrying its scale, plus the degree or pitch
  display. A frozen per-tuning table picks the pozitions by hand; each preset's scale is
  computed from the unbent notes where a named scale fits them, and named by hand where none
  does, or shown as "Unbent notes" where no named scale is right. No independent key, pozition or scale control, which keeps covariance, and the app's
  core loop, off the page. Only 10 of the most played tunings get a page to start with; setup
  links and embeds take all 51. To be settled by use: the lists only grow, so narrow is the cheap
  start. Settled 2026-11-09, with the user.
- **What should the pages look like?** Usable first, dramatic later. Of three directions
  drawn on the design canvas, the field guide is what `/t/` should convey: the page explains
  its tuning and teaches how to read the harp face, rather than only showing it. On a phone
  the harp face stands upright. Both are Phase B. The bolder styling, circular bend cells
  and a brass comb in place of the grey home rows, becomes its own stage after Phase B and
  reaches the app as well as the widget. Settled 2026-11-10, with the user.
