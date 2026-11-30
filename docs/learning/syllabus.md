# Syllabus

**As of 2026-11-30.** Covers the `harpguru` side of the AWS pathway's Phase B: the widget's
build and deploy, the setup link's format, the app's side of the links that open it, and the
release pipeline that ships the app, with what it takes to sign in to AWS, Expo, Apple and
Google along the way. Since Phase B, it also covers the first item after it: checking an
Android bundle for Google's 16 KB memory-page requirement. The AWS side, in `harpguru-cloud`, has a tutor of its own; it appears
here only where this repo meets it.

**What is built.** The widget, `apps/harpguru-widget`, is **live** on harpguru.com since
2026-11-11: its deploy workflow ran for the first time when #182 merged to `master`, assumed
the deploy role `harpguru-cloud` made, filled the pages bucket and cleared the cache. The same
merge released v18.5.0 through the release workflow. The app's side of the links, Phase B's
step 7, was built on `178-app-deep-links`: the share sheet with its link and QR code, the
`associatedDomains` entitlement and the Android intent filter, the picker that opens an
incoming `/s/` link, and the links to `/privacy`. Test builds of it at v18.6.0 were
**device-tested on both platforms on 2026-11-29**, and deep links work end to end. It was
**merged the same day, as #186**: the merge tagged v18.6.0, queued its builds for open
testing, set off the iOS build's submission for Beta App Review, and redeployed the widget
with its privacy links. The findings' "Where Phase B stands" (item 4) records the merge and
the three workflows it ran. Whether Apple approved the build, and whether v18.6.0 has reached
either store's production track, is the owner's to say: no source records it. That completes
Phase B. What comes next is planned in the roadmap's "After Phase B: the order, settled
2026-11-29". Of it, this learning companion (item 4) is built, and so is item 2: the fix for
the Play Console's 16 KB warning, removing an unused `expo-router`, was **merged on
2026-11-30, as #191**, which tagged v18.7.0, queued its builds for the stores' testers, and
redeployed the widget. Its test builds were checked and used on devices first. The findings'
"Android's 16 KB memory pages" records the evidence and the merge. Whether either store
has approved it, whether it or v18.6.0 has reached a production track, and whether the
warning clears, is the owner's to say: no source records it yet. The rest of the order is
not built.

**Priority now: topic 3**, the links that open the app, which is the newest must-own topic and
the one the device test has just proved. Then topic 2, how the pipelines sign in, since the
iOS signing failure on 2026-11-28 showed one of its edges. Topic 6 is new, a should-understand
topic: take it when the 16 KB warning's outcome comes in, or before R8's release.

Each topic gives its tier and why, what I should be able to answer, and its sources. The
sources hold the facts; this file deliberately does not restate them. Sources are named by
path, as listed in the README's sources, and a quoted name after a path is a heading, or a
bold item or paragraph, inside that file. The tiers are defined in the README, and the tiering here is
a proposal, to be argued with.

---

## Must own

### 1. A setup link is the setup: a URL that can never break

- **Covers:** the decision that a setup link is a URL describing the setup itself, with no
  database behind it; the URL format every page and the app share, written and read by
  `harpstrata`'s `setup-url`; and why that makes the format a permanent contract.
- **Why must own:** it is the design decision the whole phase rests on, and its cost is
  permanent: every QR code printed is a promise that the format keeps. I should be able to
  defend it against short codes in a database, and say what a careless change would break.
- **Be able to answer:** what a setup link looks like, and why it is a self-describing URL
  rather than a short code looked up somewhere; why printed QR codes make the format a
  permanent contract, and what may never change about a key, and what a reader does with a key it doesn't know; what each key
  means and its default, and why the defaults are permanent too; why tunings and scales are
  written as slugs from frozen tables rather than from their names or enum values; what
  "reading is lenient, writing is canonical" means, with an example of each; what happens to a
  bad value, an unknown key, a repeated key, and a query longer than the limit, and how
  `readSetupQuery` and `readSetupUrl` differ there; what happens when both `d` and `s` are
  given, and why `d` lets `/s/` carry any
  real setup; what a bare `#` does to `k=F#`; why a page rewrites its own address after
  loading, and what that leaves in the request logs; what `/t/` accepts, and why less than
  `/s/`; how the tests show a hostile query never throws.
- **Sources:** `roadmap-planning/roadmap.md` "Phase B — The public harpface" and "Settled since
  writing" (the entries "How does a teacher make a setup link, and does it need a datastore?",
  "What is the URL format?" and "What does `/t/` let you change?");
  `roadmap-planning/aws-pathway-findings.md` "Phase B: the URL format, decided 2026-11-09" and
  "Phase B: what `/t/` offers, decided 2026-11-09", and "Phase B: the widget built, and checked
  under the live CSP, 2026-11-09" (its paragraph "Where Phase B stands, 2026-11-11", item 3,
  the bullet "The pages correct their own address after loading");
  `roadmap-planning/phase-b-handover.md` "Decide early: these are permanent";
  `packages/harpstrata/src/setup-url/setup-url.ts`;
  `packages/harpstrata/src/setup-url/setup-url.test.ts`.

### 2. How the pipelines sign in, and what a pushed branch can reach

- **Covers:** every credential the four workflows use, and where each one lives: `EXPO_TOKEN`
  as a repository secret; the App Store Connect API key in the `apple-beta-review`
  environment, restricted to `master`; the store signing credentials on EAS's servers; and
  AWS, reached with no stored credential at all, through OIDC (OpenID Connect) and the
  `harpguru.com` environment. Also why the widget is built in a job with no credentials.
- **Why must own:** these are security decisions I made, each weighing what a leaked
  credential would cost against the convenience of holding it. Anyone who can push a branch
  can run a workflow, so I should be able to say unprompted what such a person could reach,
  and why it stops there.
- **Be able to answer:** which credentials CI holds, which it doesn't, and where each lives;
  why a repository secret is readable by a workflow on any branch, and which workflow makes
  that matter; why `EXPO_TOKEN` is accepted as a repository secret, and what its exposure
  would cost; why the App Store Connect key is in an environment instead, what the
  environment's branch policy does, and why GitHub enforcing it on its servers matters; why
  `ASC_KEY` holds the `.p8` file's contents rather than a path; why `beta-review.yml` is
  `master`-only by construction, and what "by a condition" would have risked; how the deploy
  job gets into AWS with no access key: what `environment: harpguru.com` and
  `permissions: id-token: write` each do (the sources only require the second; what it does
  is general knowledge), and what the token's subject then says; what the
  role on the AWS side requires of that subject, and who decides who may deploy; why the
  build job has neither the environment nor any credentials; what the role may do once
  assumed, and why the deploy needs nothing more; what "Not authorized to perform
  sts:AssumeRoleWithWebIdentity" would mean; what a branch pushed by someone else could and
  could not do with each workflow.
- **Sources:** `docs/release-pipeline.md` "Credentials"; `.github/workflows/test-build.yml`;
  `.github/workflows/beta-review.yml`; `.github/workflows/deploy-widget.yml`;
  `.github/workflows/release.yml`; `roadmap-planning/roadmap.md` "How the two connect";
  `roadmap-planning/phase-b-handover.md` "The deploy workflow";
  `roadmap-planning/aws-pathway-findings.md` "Phase B step 2 deployed: the deploy role,
  2026-11-08", and "Phase B: the widget built, and checked under the live CSP, 2026-11-09"
  (its paragraph "Where Phase B stands, 2026-11-11", item 3, the bullet "The trust policy held
  on its first real test").

### 3. Links that open the app, from the app's side

- **Covers:** Phase B's step 7: how a `/s/` link opens the app on each platform, and how the
  app takes it. The `associatedDomains` entry and the intent filter in `app.json`, and what
  Expo generates from them; `autoVerify`; a link arriving at a cold start and while the app
  runs; reading every incoming URL as untrusted with `readSetupUrl`; the picker, offering each
  harp face or the browser; the hand-off to `/s/web`; the share sheet's link and QR code; and
  what the device test on 2026-11-29 showed. The website's half, the AASA
  (apple-app-site-association) file and `assetlinks.json`, is `harpguru-cloud`'s, and is
  named here only where the app depends on it.
- **Why must own:** anyone's QR code now drives the app's state, so how a link is checked is a
  security property; and whether a link opens the app or the browser is decided by a few lines
  on each side that must agree. A mistake either leaves the links unclaimed or sends people
  round in a loop between the app and the browser.
- **Be able to answer:** what `applinks:harpguru.com` and the intent filter each say, and
  which file on harpguru.com each platform checks them against; what `autoVerify` asks Android
  to do (general knowledge: the sources only set it), and which key's fingerprint the check
  depends on; why the filter matches the exact
  path `/s/`, and why that leaves `/s/web` out though the query can be anything; why the marker
  is a path rather than a query parameter; how a link reaches the app when it was closed, and
  when it was already running, and why `singleTask` matters for the second; what
  `readSetupUrl` accepts and refuses, why it refuses `/s/web`, and what the app does with a
  refused link; why the browser gets the link's own query at `/s/web` rather than the
  canonical rewrite; what choosing a harp face does to it, and why it switches to Explore;
  why the picker lists any number of harp faces; that a URL typed into a browser's address bar
  never opens the app, and how the device test therefore opened its links; what a hand-typed
  `/s?…` does on each platform, and why both are safe; how the share sheet, opened from the scales menu's third page,
  builds its link and QR code with no network, and why the QR code is drawn as runs rather than modules; what the
  device test checked, and what is still open about a copied `/s/web` address.
- **Sources:** `apps/harpguru-expo-boilerplate/app.json`;
  `packages/harpguru-core/src/hooks/use-incoming-setup-link/use-incoming-setup-link.ts`;
  `packages/harpguru-core/src/hooks/use-incoming-setup-link/use-incoming-setup-link.test.tsx`;
  `packages/harpguru-core/src/components/open-incoming-setup-link/open-incoming-setup-link.tsx`;
  `packages/harpguru-core/src/components/open-setup-picker/open-setup-picker.tsx`;
  `packages/harpguru-core/src/components/share-sheet/share-sheet.tsx`;
  `packages/harpguru-core/src/utils/setup-from-state/setup-from-state.ts`;
  `packages/harpguru-core/src/utils/get-qr-runs/get-qr-runs.ts`;
  `packages/harpstrata/src/setup-url/setup-url.ts` (`writeSetupUrl` and `readSetupUrl`);
  `roadmap-planning/roadmap.md` "Phase B — The public harpface" (the last three bullets in
  this repo's list), "Settled since writing" (the entries "What happens when a setup link
  is opened on a phone with the app?" and "What is the open-in-browser marker?") and "Open
  questions" (the entry "Should the app hold more than two harp faces?");
  `roadmap-planning/aws-pathway-findings.md` "Phase B: the open-in-browser marker, decided
  2026-11-09 (unblocks harpguru-cloud #4)", and "Phase B: the widget built, and checked under
  the live CSP, 2026-11-09" (its paragraph "Where Phase B stands, 2026-11-11", item 4; item 3,
  the bullets that start "**`assetlinks.json` carries the fingerprint" and "**Devices read the
  AASA from Apple's CDN"; and the paragraph after item 4 that starts "Also open: **a copied
  `/s/web` address").

## Should understand

### 4. Signing the app, and why CI can't add a capability

- **Covers:** what signs an iOS build: the distribution certificate and its private key, the
  App Store provisioning profile, and the capabilities of the App ID it names; why the first
  iOS test build of step 7 failed on 2026-11-28, and how it was fixed; the renewal due before
  2027-11-28; and on Android, Play App Signing's two keys, and which one `assetlinks.json`
  names.
- **Why not must own:** these are Apple's and Google's rules, not my decisions. What I should
  own is in topics 2 and 3: that EAS holds the credentials, and that the website's file must
  name the key phones see. Know enough to recognise the failure and the fix.
- **Be able to answer:** what a distribution certificate, its private key and a provisioning
  profile each are, and which of them a build uses; what an entitlement is, and why adding
  one to `app.json` broke the next build; where the message appeared and what it said; why a
  CI build can use the credentials but not change them; what the fix did, in outline, and why
  it needed a person signed in to Apple; what happens after 2027-11-28; why the expired Ad Hoc
  credentials don't matter; on Android, which key the build is signed with and which key the
  phone sees, and why `assetlinks.json` carries the second one's fingerprint.
- **Sources:** `docs/release-pipeline.md` "iOS signing: what CI can't do";
  `roadmap-planning/aws-pathway-findings.md` "Phase B: the widget built, and checked under the
  live CSP, 2026-11-09" (its paragraph "Where Phase B stands, 2026-11-11", item 3, the bullet
  that starts "**`assetlinks.json` carries the fingerprint", and item 4, the bullet "The first iOS test build failed to sign"); `apps/harpguru-expo-boilerplate/app.json`.
  No source yet explains Play App Signing beyond one sentence: say so rather than filling in.

### 5. The widget's build and deploy

- **Covers:** how the widget becomes files in the pages bucket: the web export under `/w/`,
  laid out as the object keys harpguru.com serves; and `deploy-widget.yml`, which builds
  without credentials, then uploads in three passes with two kinds of `Cache-Control`, and
  invalidates the pages.
- **Why not must own:** the decisions behind it, the paths, the cache key and the deploy role,
  are `harpguru-cloud`'s, and its tutor covers them. This is how this repo meets that
  contract. Know why there are three passes and two cache rules; the commands themselves are
  reference.
- **Be able to answer:** what triggers a deploy, and why the widget has no version to wait for;
  what the contract asked of the object keys, and why the bundle sits under `/w/`; why the
  build and deploy are separate jobs; what each of the three passes uploads or deletes, and
  what a page would name that wasn't there if the order were different; why `--delete` in one
  pass never removes the other pass's files; why the bundle is cached a year as `immutable`
  while the pages are `no-cache`, and what makes the first safe; which paths are invalidated,
  and why not the bundle; why `sync` re-uploads unchanged bundle files, and why that is
  harmless; what the first deploy put in the bucket, and how it was checked; why the handover
  said two passes and the workflow has three.
- **Sources:** `.github/workflows/deploy-widget.yml`; `roadmap-planning/phase-b-handover.md`
  "The contract the widget's deploy must meet" and "The deploy workflow";
  `apps/harpguru-widget/README.md`; `apps/harpguru-widget/scripts/lay-out-pages.ts`;
  `roadmap-planning/aws-pathway-findings.md` "Phase B: the widget built, and checked under the
  live CSP, 2026-11-09" (its paragraph "Where Phase B stands, 2026-11-11", items 2 and 3, and
  the bullet "The deploy workflow is").

### 6. Android's 16 KB memory pages: checking the bundle, not the warning

- **Covers:** the Play Console's warning about devices with 16 KB memory pages, and how it was
  traced to one library: Google's two tests of a bundle, each library's `LOAD` alignment and
  how the bundle packs them; the NDK (Android's native development kit) each library was
  built with; following a library back to the dependency that brought it, through the
  bundle's `dependencies.pb`; the fix, removing `expo-router`, merged as v18.7.0 and sent to
  the stores' testers; and why
  R8, which a second warning asks for, gets a release of its own.
- **Why not must own:** the requirement is Google's, and the fix was one line removed. What is
  worth having is the method: check the artefact rather than take the warning's word, and
  change one thing in the Android build per release. It is the method R8's release repeats.
- **Be able to answer:** what the warning actually said, and why a check of alignment alone
  would have looked like a pass; when the requirement starts to block updates, and why Play
  accepting v18.5.0 and v18.6.0 said nothing about compliance; what a memory page is, and why
  a library's alignment matters on a 16 KB device (general knowledge: the sources give only
  the numbers); what `0x4000` and `0x1000` mean in a `LOAD` segment's alignment; what
  `PAGE_ALIGNMENT_16K` describes, and how it was read with no Java for `bundletool`; where an
  `.aab` keeps its native libraries, and why searching an APK's path would look like a pass;
  how the NDK that built a library is read, and which library was older than r27; how that
  library was traced to `expo-router`, and why a chain read upward in `dependencies.pb` can
  run backwards; why a dependency nothing imported was in the build at all (how Expo links
  native modules is general knowledge), and since which release; what had to be checked about the first `.aab` offered before anything else; what
  a version code is, and why the Console names those rather than versions; what removing
  `expo-router` did to the code's size, and why that is R8's baseline now; what is still
  unknown, and which libraries would be traced next; why R8 was kept out of v18.7.0, and
  where its risk lies.
- **Sources:** `roadmap-planning/aws-pathway-findings.md` "Android's 16 KB memory pages, and
  what else the Play Console flags, 2026-11-29" (its bullets, and the paragraph that starts
  "**How to check an Android bundle.**"); `roadmap-planning/roadmap.md` "After Phase B: the
  order, settled 2026-11-29" (item 2: its "How to start" steps 1 to 3, and its paragraph
  "Where it stands, 2026-11-30" with the steps under it) and "R8 and Play's DEX optimisation
  warning"; `docs/release-pipeline.md`
  "Build identity is not release version".

---

## Curiosity

These are worth your time if they interest you. Skipping them leaves no gap.

- **Releasing the app**: build number versus version, and who owns each; Compatible
  Versioning, and how `/cut-release` works out a version; why the tag is cut on the merge to
  `master` and not on the tested branch; why the tag is pushed with `--no-verify`; why the
  `production` submit profile reaches no production track; closed versus open testing on each
  store; and why Beta App Review, and the workflow that submits for it, apply only to external
  TestFlight testers. `docs/release-pipeline.md`; `.github/workflows/release.yml`;
  `.github/workflows/test-build.yml`; `.github/workflows/beta-review.yml`;
  `apps/harpguru-expo-boilerplate/eas.json`;
  `apps/harpguru-expo-boilerplate/scripts/check-release-version.py`;
  `.claude/skills/cut-release/SKILL.md` "The version scheme".
- **Why the widget is 1.8 MB, not 6.2**: the `harpguru-core/standalone` entry, and what Metro
  doesn't tree-shake. `roadmap-planning/aws-pathway-findings.md` "Phase B: the widget built,
  and checked under the live CSP, 2026-11-09" (the bullet "The bundle is 1.8 MB").

---

## Not yet built, so not for study

What the roadmap's "After Phase B: the order, settled 2026-11-29" plans, and what is deferred.
When any of it is built, the topics it touches change, as noted.

- Promoting v18.6.0 and v18.7.0 to production, the owner's step in each store, and whether
  the Console's 16 KB warning then clears. If it doesn't, topic 6 gains the next libraries to
  trace.
- R8, which Play's DEX optimisation warning asks for: its own release, after v18.7.0. It would
  extend topic 6, since its check reads the bundle's code as well as its native libraries.
- The creator tag: a reserved URL key so a partner's links can be counted. It would change
  topic 1, since the pages and the app may then keep a key they drop today.
- The app's menus: the three yellow tabs gathered into one drawer, with share moving into it
  from the scales menu's third page, which topic 3 describes. Respecting the phone's own text
  size, app-wide. A review of the animations and of efficiency.
- Restyle: the harp face's new look, tried in the widget first.
- Paste or scan of a link inside the app, and whether it should accept `/s/web`.
- A fix for a copied `/s/web` address, which opens in the browser for everyone.
- Everything in phases C to F, including Phase C's custom tunings, which the URL format leaves
  room for, and Phase D's counting of the request logs, which a proposal would split off and
  bring before Phase C.
