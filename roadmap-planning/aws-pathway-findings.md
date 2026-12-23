# AWS pathway — technical findings

Supporting reference for [`roadmap.md`](roadmap.md). Domain vocabulary, the tuning data
model, and facts established by investigation rather than assumption.

**Everything in the verified section is dated. Re-check before relying on it.**

## Domain vocabulary

Essential for reading this codebase. Condensed from the archived `harpstrata` README.

- **Apparatus** — the physical harp being represented. Governs the pitch relationships and
  which bends exist on each hole. Composed from a tuning plus a valving.
- **Interaction** — how a pitch is produced from one hole: blow, draw, bends, overblows,
  overdraws, valved blows and draws. Every hole has at least a blow and a draw.
- **Pozition** — the position the harp is played in, which relocates the root note and so
  changes the role every interaction plays. **Deliberately misspelled with a `z`**, because
  `Position` is reserved in TypeScript. It is spelled this way everywhere, without
  exception.
- **Pitch** — the tone produced at a hole interaction. Also how a harp's key is named: the
  pitch at the first-pozition root degree.
- **Degree** — the scale degree that pitch represents, given the pozition.
- **IsActive** — whether a matrix position is currently highlighted, e.g. because it is part
  of a selected scale.
- **HarpStrata** — a composition of all the above: a particular harp, viewed a particular
  way. Carries its inputs so the same strata can be reproduced.
- **Covariance** — harp key, pozition and song key are mutually dependent. Change one and
  exactly one other moves while the third holds. Which one holds depends on whether the
  harp face is currently showing pitches or degrees.

## The tuning document

The thing the whole extension is built around, and it is very small.
From `packages/harpparts/src/tuning/types/tuning-types.ts`:

```ts
export type Tuning = {
  readonly id: TuningIds // a string enum — see the refactor below
  readonly shortName?: string
  readonly category: TuningCategories
  readonly reedArrays: HarpFaceFacts<ReedArray>
}
```

A `ReedArray` is two rows of pitch identifiers — blow, then draw — of 7, 10, 12, 13 or 16
entries. The entirety of Country tuning, from `packages/harpparts/src/access-parts/constants`:

```ts
export const COUNTRY: Tuning = {
  id: Country,
  category: CommonDiatonic,
  reedArrays: {
    harpface1: [
      //  1    2    3    4    5    6    7    8    9   10
      [c1, e1, g1, c2, e2, g2, c3, e3, g3, c4], // blow
      [d1, g1, b1, d2, gb2, a2, b2, d3, f3, a3], // draw
    ],
  },
} as const
```

Sub-1KB of JSON. **Bends, overblows and overdraws are derived** from the blow/draw pairs by
`harpparts`, not stored — so a custom tuning is a name, a category and two short arrays of
integers.

Validation helpers already exist in `packages/harpparts/src/apparatus/utils/`:
`is-hole-valid` and `get-hole-array-error-messages`. The hard part of a tuning creator is
already written.

### The one app-side refactor

`id` is typed `TuningIds` — a string enum of the 51 built-in tunings
(`MajorDiatonic = 'Major diatonic'`, and so on). A user-authored tuning has no enum member,
so that identifier must widen before custom tunings can load.

It is contained work, but everything downstream of it depends on it. **Do it at the start
of Phase C, not the end.**

## Package layout

`packages/` is a yarn workspace. `main` points at `./src/index.ts` in each — raw TypeScript,
transpiled by the consumer's babel, with no build step.

| Package          | Role                                                                                     | Public API                                                   |
| ---------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `harpparts`      | Foundational concepts: pitches, degrees, pozitions, scales, tunings, valvings, apparatus | many; see its README                                         |
| `harpstrata`     | Composes a viewable harp; since 2026-11-09 also the setup URL format and unbent degrees  | `getHarpStrata`, `getPropsForHarpStrata`, `getUnbentDegreeIds`, the `setup-url` readers and writers |
| `harpcovariance` | The key / pozition / song-key relationship                                               | `getCovariantSet`, `getCovarianceSeries`, `CovariantMembers` |
| `harpguru-core`  | The React Native UI                                                                      | `HarpGuru`; `harpguru-core/standalone`: `StandaloneHarpFace`, `getColors`, `privacyNoticeUrl` |

`apps/harpguru-expo-boilerplate` is a thin Expo shell: `registerRootComponent(App)` where
`App` renders `<HarpGuru>`, passing it the store's review prompt as `requestReview`. Note the
existing doc explaining why `react-native-reanimated` and `react-native-gesture-handler` are
declared there despite only being used in `harpguru-core` — omitting them makes EAS builds
crash on open.

### Domain content counts

Counted from the `ordered*.set(...)` calls in
`packages/harpparts/src/access-parts/constants/`. Recounted 2026-09-23; only the tuning
count moved, and #180 moved it.

| | |
| --- | --- |
| Tunings | 51 |
| Pozitions | 12 |
| Scales | 23 |
| Pitches | 12 |
| Degrees | 12 |

### `harpguru-core` exposes nothing but the whole app

This constrains Phase B more than anything else in the codebase.

```ts
// packages/harpguru-core/src/components/index.ts — the entire file
export { HarpGuru } from './harp-guru'
```

`HarpFace`, `HarpFaceFragment`, `HarpRow`, `HarpCell` and the rest are private. **A widget
cannot reuse the harp face until `harpguru-core` exports it**, so that export is a
prerequisite task rather than an incidental one.

*Done 2026-11-09:* `harpguru-core` has a second entry, `harpguru-core/standalone`, carrying
`StandaloneHarpFace` and `getColors` without the app. The main entry still exports only
`HarpGuru`. The setup URL format is in `harpstrata`, which needs no React Native.

Worse, the components are not prop-driven. `HarpCell` reads app-wide state directly:

```ts
const activeDisplayMode = useHarpGuruStore((state) => state.activeDisplayMode)
```

`HarpGuruState` is a single zustand object of **26 fields** (29 since 2026-11-10, with
`frameDimensions`, `isCellInteractive` and `isUpright` for `StandaloneHarpFace`) — `activeHarpStrata`,
`activeQuizDegrees`, `fragmentHarpFaceByOctaves`, `columnBounds`, `layoutFacts`,
`dynamicSizes`, page and display modes, and so on. Rendering one cell therefore needs a
fully populated store, not a set of props.

The store itself *is* exported, which is the way through:

```ts
// packages/harpguru-core/src/store/index.ts
export { createHarpGuruStore } from './create-harp-guru-store'
export { StoreProvider, useHarpGuruStore, useHarpGuruStoreInstance } from './store-context'
```

`getInitialGlobalState` (in `components/harp-guru/utils`) already builds an initial state.
So a widget can create a store, fix the tuning, expose only key and pozition, and leave the
unused fields at their defaults, without refactoring the components to take props.
**Settled 2026-09-23** — the verified findings below say what the tree actually reads, and
the roadmap records the decision.

## Repo conventions

Constraints on any change made here. Non-obvious, and each one bites.

**Adding a workspace does not add it to the test run.** `workspaces` is `["apps/*",
"packages/*"]`, and root `lint` and `tsc` use `yarn workspaces run`, so they pick up a new
workspace automatically. Root `test` does **not** — it enumerates workspaces by name:

```json
"test": "yarn workspace harpcovariance run test && yarn workspace harpparts run test && yarn workspace harpstrata run test && yarn workspace harpguru-core run test"
```

A new `apps/harpguru-widget` with tests will be silently skipped in CI unless that line is
edited. Note also that the current list contains no `apps/*` entry at all.

*Done 2026-11-09:* the line now ends `&& yarn workspace harpguru-widget run test`. The
convention stands for the next workspace.

**A husky `pre-push` hook runs `yarn lint`, `yarn tsc` and `yarn test`.** So the gap above
is live at push time: `lint` and `tsc` will cover a new workspace, `test` will quietly not.
See `docs/git-hooks.md`.

**Releases are coordinated across the monorepo, and the process is automated.**
`/cut-release` reads every CHANGELOG, derives each package's new version from its
Compatible Versioning markers, and applies those numbers across the repo. Merging the
result to `master` is the release trigger: CI tags the merge commit, builds it on EAS and
submits it to open testing. `expo.version` in `apps/harpguru-expo-boilerplate/app.json` is
the only version field a human sets — the iOS build number and the Android version code
are counters owned by EAS and **must not be reintroduced**. See `docs/release-pipeline.md`,
which is the durable record.

What the automation does not do is decide. The Unreleased CHANGELOG entries, and the
`MAJOR:`/`MINOR:` markers that drive the arithmetic, are written as the work happens.

This still matters for Phase C: **widening `TuningIds` is a change to `harpparts`**, so the
version bump ripples into everything depending on it. `/cut-release` performs that ripple;
what it needs is an Unreleased entry in each affected package, written at the time rather
than reconstructed at the tag.

**Each package has `.eslintrc.js` and `.prettierrc.js` extending the root base configs.** A
new workspace needs both, or it will be linted inconsistently.

---

## Verified findings

### harpguru.com mail forwards only, 2026-12-23

The user: the harpguru.com mailbox can no longer **send**. Its sending side at Heart Internet
was allowed to lapse; only Heart's forwarding of the public contact mailbox to the owner's
personal mailbox still works. So mail to the contact address still arrives, but nothing goes
out as harpguru.com: the message to Ronnie (roadmap item 5, 5g) went from the owner's personal
address, saying so. Phase D's monthly report, which the roadmap already delivers by SES, and
Phase E's Cognito invitations would send from AWS rather than Heart, so this changes nothing
planned; but a harpguru.com sender there needs the domain verified in SES, with its SPF and
DKIM records in the zone, and a person writing as harpguru.com again needs a mailbox that
sends. The forwarding depends on the `MX` and
`mail` records kept since 2026-09-26 ("harpguru.com, re-checked 2026-09-25").

### The in-app review prompt: the platforms, the module and the test switch, 2026-12-21

Roadmap item 7's "Not checked" facts, read at the source on 2026-12-21. Apple's documentation
pages render with JavaScript, so they were read as the JSON behind them
(`developer.apple.com/tutorials/data/documentation/storekit/….json` and
`…/design/human-interface-guidelines/ratings-and-reviews.json`); the guidelines page is plain
HTML.

**Apple.** Every fact the plan took from memory holds, and Apple adds advice the plan hadn't
weighed:

- **Guideline 5.6.1**: "Use the provided API to prompt users to review your app; … we will
  disallow custom review prompts." Confirmed.
- **Three times in 365 days**: `SKStoreReviewController.requestReview(in:)` says "If the person
  hasn't rated or reviewed your app on this device, StoreKit displays the ratings and review
  request a maximum of three times within a 365-day period", and once they have, only "if the
  app version is new, and if more than 365 days have passed since the person's previous
  review." The system checks for earlier feedback itself. People can also "opt out of
  receiving these prompts for all apps".
- **Nothing comes back**: "this method may not present an alert". It returns nothing.
- **Testing**: "When your app calls this method while it's in development mode, StoreKit always
  displays the rating and review request view … However, this method has no effect in apps
  that you distribute for beta testing using TestFlight." Confirmed: no iOS test build of ours
  can show it.
- **When to ask.** "Requesting App Store reviews": ask "at a time that doesn't interrupt what
  someone is trying to achieve … for example, at the end of a sequence of events that they
  successfully complete"; avoid asking at launch; and **"Avoid requesting a review as the
  result of a user action."** The method's page: "don't call [it] in response to a button tap
  or other user action", because it may show nothing. Apple's sample asks from a "Process
  Completed" scene only after the person has paused there "for a few seconds", which "limits
  the possibility of the prompt interrupting them before they move to a different task". The
  Human Interface Guidelines add: avoid "first launch or during onboarding", "avoid
  interrupting people while they're performing a task", and "look for natural breaks or
  stopping points". This is advice, not a guideline: 5.6.1 requires only the API.
- **Offline**: not stated.

**Google** (`developer.android.com/guide/playcore/in-app-review`, its `kotlin-java` and `test`
pages):

- **A quota, with no number**: "a time-bound quota on how often a user can be shown the review
  dialog … The specific value of the quota is an implementation detail, and it can be changed
  by Google Play without any notice." The page's only hint is an example: asking more than once
  in a short period, "for example, less than a month", might not show it.
- **Nothing comes back**: "The API doesn't indicate whether the user reviewed or not, or even
  whether the review dialog was shown. Thus, no matter the result, continue your app flow."
  On an error: "don't inform the user or change your app's normal user flow."
- **No question first, no button**: "Your app shouldn't ask the user any questions before or
  while presenting the rating button or card, including questions about their opinion (such as
  'Do you like the app?')", and "you should not have a call-to-action option (such as a button)
  to trigger the API". Also: ask "after a user has experienced enough of your app", don't
  prompt excessively, and show the card as it is. Unlike Apple, Google doesn't advise against
  asking straight after an action that isn't a review button.
- **Devices**: Android 5.0 or later with the Play Store installed. **Offline**: not stated.
- **Testing**: it needs an install from Play. "The quota limits are not enforced if the app is
  downloaded from the internal test track", where the tester must be on the testers list, use
  that account as the Play Store's primary account, have installed the app from Play, and
  **have no existing review** of the app. Internal app sharing can't submit reviews.
  `FakeReviewManager` doesn't show the card. So our Android test builds, on the internal
  track, can show it every time, to a tester who hasn't reviewed Harp Guru.

**The module: `expo-store-review`.** npm's `latest` is 58.0.3, which is also its Expo 58
version (dist-tags `sdk-57` 57.0.3, `latest` 58.0.3, read 2026-12-21). Read from its package:

- No config plugin (`app.plugin.js` is absent), an empty `AndroidManifest.xml`, and
  `expo-module.config.json` registers only `StoreReviewModule`: autolinking and the dependency
  are all it needs. Its peer dependencies are `expo` and `react-native`, any version.
- Android: `com.google.android.play:review` 2.0.1 and `review-ktx` 2.0.0, Kotlin and Java, so
  no native library is expected (it also brings `play-services-base` 17.3.0); the test build's
  bundle check confirms it. `requestReview` **rejects** if Play's flow fails or the activity has
  gone (58.0.3 fixed that case crashing), and `isAvailableAsync` is true when the Play Store is
  installed.
- iOS: `AppStore.requestReview(in:)` on iOS 16 and later. `requestReview` **throws** when there
  is no foreground scene. `isAvailableAsync` is false only in TestFlight (a sandbox receipt with
  no embedded provisioning profile).
- `requestReview` falls back to opening a store URL from `app.json` when the native module is
  missing. We set no store URLs, so that fallback can only warn. Any call must catch, and
  ignore, a rejection.

**The test switch.** Test builds and releases both build with `--profile production` today. EAS
documents one way to give a build an environment variable: the build profile's `env` in
`eas.json`, "set on the Expo Build builder". Not checked: whether a variable set in the GitHub
workflow's shell reaches EAS's builder, since the docs don't say. So the switch is a new build
profile, such as `test`, extending `production` and adding `env`, which `test-build.yml` names
instead. Not checked: whether `EXPO_PUBLIC_` values from a profile's `env` are inlined into the
bundle (the docs show them coming from EAS's environment variables), and whether the remote
version counter is shared across profiles. The first test build settles both. **Later the same
day the user dropped the switch**: at 1 in 50, Android's internal track shows it often enough,
and iOS can't be tested before production anyway.

**As built, 2026-12-21** (commit `0ef705cc`, with the pause and the holds changed after a review
later that day):

- **Where it lives.** The app passes `expo-store-review`'s `requestReview` into `HarpGuru` as an
  optional prop (`HarpGuruProps`, also in the hand-kept `src/index.d.ts`), so the native module is
  the app's dependency alone. Everything else is in `harpguru-core`, where it is tested:
  `hooks/use-review-prompt` (the 1 in 50 chance, `is-moment-to-ask.ts`, and a provider holding a
  single pending ask), `harp-guru-page/hooks/use-review-prompt-on-menu-close`, and in
  `open-incoming-setup-link.tsx` a hold while the picker is open and the offer once a harp face
  is chosen.
- **The pause is 1 second** (3 as first built; the user's reason is in roadmap item 7). A good
  moment that wins the chance starts it; the store is asked when it ends. The menus take 0.3
  seconds to slide away. A menu or the drawer opening, another setup link arriving, or the app
  unmounting cancels it.
- **Never over a menu.** Nothing is asked if a menu is open on either page when the pause ends.
  Without that, a link opened into a harp face whose menu was already open asked over the menu,
  as did turning to a page with one open. A menu left open on the hidden page also stops it,
  which only means asking a little less often. Tapping the harp face doesn't stop it.
- **One ask at a time.** A second good moment during the pause restarts it. A rejection from the
  module is caught and ignored.
- **The widget's bundle is unchanged**, byte for byte: its web export on the branch and on
  `master` both produced `index-0a4da43694eb65a5184d721667c5d21d.js`. That needed the provider
  imported from `hooks/use-review-prompt` directly, not through `src/hooks/index.ts`: the
  widget's harp face reaches that barrel, and Metro doesn't tree-shake, so the first build carried
  the provider's inert code into the widget.
- **`yarn.lock` changes** (`expo-store-review` 58.0.3, hoisted to the root `node_modules` like
  the other Expo modules), so the merge redeploys the widget, unchanged.
- **Expo Doctor** reports three patch versions behind (`expo` 58.1.2 for ~58.1.4,
  `react-native-worklets` 0.13.0 for 0.13.3, `jest-expo` 58.0.16 for ~58.0.17), on `master` too:
  not this change's, and left alone.
- **Seeing it in a test build:** only on Android, installed from Play's internal track, signed in
  to Play as a tester who has never reviewed Harp Guru. Close a menu to the bare harp face,
  outside quiz mode, and wait a second: about one close in 50 asks, so expect dozens of
  tries (about 1 in 5 that it takes more than 80). TestFlight never shows it.

**Privacy, checked 2026-12-21.** The app's code sends nothing new: the store's prompt is the
store's, and the app passes it nothing. The app's privacy policy
(`apps/harpguru-expo-boilerplate/assets/privacy-policy.md`, effective 29 November 2026) stays
true: it promises to change first "if the app changes what it does with information", which this
doesn't, and its "Apple and Google" section already says they handle the stores under their own
policies. harpguru.com's notice is about the site only. **Play's data safety form is the user's to
decide**: Google's in-app review page, under "Data Safety", lists "User-entered data (rating and
free-text review)" as collected on usage, to leave the review on the Play Store, encrypted, and
says the developer is "solely responsible for deciding how to respond" to the form. Not checked:
anything for Apple's privacy labels; Apple's own API in the app, collecting nothing, is expected
to need nothing.

### The redesign built, stages 5d and 5e, 2026-12-19

Stages 5d (the drawer and the menus) and 5e (the harp face) built together, unsupervised (the
user's choice, 2026-12-18), on `178-redesign-build` from `master` at `ff862f8b` (#201, 5c), to
the design in "The redesign's boards, stage 5c" below. Cut as v19.2.0, with `harpguru-core` at
14.2.0, the app at 12.1.0 and the widget at 2.1.0. **Not yet seen on a phone**: no emulator or
device here, so the work is checked by `yarn lint`, `yarn tsc`, `yarn test` and the snapshots'
values, and the user's test build is the first look. Nothing was asked: production at the start
is recorded as not asked in the roadmap.

**5d, the drawer and the menus**, all in `harpguru-core`:

- **Five tabs.** `MenuTabDisplayMode`, `MenuTabFragmentation` and `MenuTabExperienceMode` are
  deleted; `MenuOfDisplay`, the drawer, is fourth, as `MenuStates.DisplayMenu`.
  `MenuStashPosition` has five places, stashed two up to two down. `menuStashedScale` is 0.18 and
  `menuStashedYOffsetFactor` 0.45, so tabs stand 0.1845 of the height apart, each 0.18 tall.
- **The drawer** (`menu-of-display`): `DisplayDrawer` lays out the title "Display" in the left
  0.30 and three rows in the rest, centred top to bottom, then a rule and **Share this setup**,
  which opens `ShareSheet`, now owned by the drawer. Each pair of choices is a `DrawerChoice`; a
  choice sets the store directly (`activeDisplayMode`, `setFragmentHarpFaceByOctaves`,
  `activeExperienceMode`), and the toggles' own `utils` and `hooks` went with them. The scales
  menu lost `use-share-title`, `use-share-items` and its sheet.
- **The restyle.** `OptionRow` is every list item: bold `#222` text on the half-height pink
  highlight when chosen, plain `#444` text otherwise; the three `OptionItem*` components wrap it.
  `OptionHighlight` draws the highlight, for chosen items and for `OptionValue`, the value under
  a menu's title. A two-column row's highlight runs unbroken across both columns. A key-menu row
  is one `OptionItemWithDisplayMode` with a `secondValue`, chosen by the member that varies down
  the list. `OptionList` lost its side labels (`use-covariant-labels` is deleted) for
  `columnHeadings`, a sticky `ListHeaderComponent`, and starts 0.38 of the width in
  (`leftColumnShare`). `OptionLabel` takes `isValueProminent` for the key menu's value;
  `OptionBreak` is the uppercase heading and rule; `MenuRoundButton` is the arrows and cross.
  The menus' colours are new keys in both colour schemes (`menuText`, `menuStrongText`,
  `menuRule`, `menuChoice`, `menuChoiceOutline`, `tabIcon`). `useOptionSizes` now gives every
  size as the findings' table does, with `tapSize` the touch floor.
- **The ground only is see-through.** `useMenuAnimationValues` no longer returns an opacity; the
  open menu's background is `pageColor` at `overlayOpacity` (`toTranslucentColor`).
- **W8.** `Menu` passes its `labelCounterScale` down in a context; `MenuAccessOpen` reads it
  (`useLabelCounterScale`) instead of deriving its own six values.
- **W5.** A closed menu's lists read the store through `useMenuStore`, which keeps the value it
  last read while the menu is held: from 0.3 s after it closes until it opens, when a counter in
  context makes them re-read. `harp-guru-page.test.tsx` proves it: changing the notes with the
  menus closed renders 0 list items, where it rendered 40 before; opening the key menu renders
  them. **Tried first and dropped: `react-freeze`.** A frozen menu whose parent re-rendered
  with a store change pending looped until the test ran out of memory; it would have spun on a
  phone too.
- **Tests.** The page test finds five tabs a page, and opening and closing the drawer redraws no
  cells. `are-option-stacks-equal` compares headings by their text, so a new array of the same
  headings is no change.

**5e, the harp face:** `getCellShape` reads each cell's interaction from
`activeInteractionMatrix` (added to `usePositionAnalysis`). `HarpCellAccessible` draws a shape
inside a full cell's touch area: a note cell with corners at 0.26 `s`, a bend as a circle 0.84
`s` across, an overblow or overdraw `s` wide and 0.5 `s` high with the note cell's corners (capped
at half its height). The note is laid out for a full cell and scaled to fit: 0.84 in a bend,
0.7 in an overblow, 0.5 there for a note with an accidental, which is drawn on a slant. Notes in
cells are semi-bold (`RenderedTone`'s new `fontWeight`). In colour scheme 1, the one in use:
`activeOutline` is black at 55%, which the legend shares; `homeRowsColor` is `#f1f1f1`, with
corners 0.3 `s`; hole numbers are `#666` at 0.27 `s`, never under 10. The legend's degrees are
pills. 18 snapshots in seven files changed, checked by their values before updating: 0.84 and
0.5 shapes, the new radii, colours and sizes.

**Decided alone, for the user to review** (the findings didn't settle these):

1. **The zoom slider keeps `#ddd`**, as a new `zoomSlideColor`: it shared `homeRowsColor`, and
   at `#f1f1f1` it would nearly vanish against the page. The tabs' grey icons kept `#ddd` too
   (`tabIcon`).
2. **The home rows aren't padded by 0.1 `s`.** Their widths come from the cell count, so
   padding would squeeze the cells; only the colour and corners changed.
3. **Overblows' notes are 0.7 of a full cell's**, or 0.5 with an accidental: the boards showed
   0.74 of the shape's height, but a slanted sharp and flat needs the smaller scale to fit.
4. **Notes in cells keep today's size** (the boards drew them at 0.44 `s`, against 0.46 `s`):
   the findings didn't list it.
5. **The drawer's row labels are `#222`** (`menuStrongText`); the board used `#333`.
6. **A list's right padding is the touch floor plus step 6**, as on the boards, in place of
   step 11, so the lists clear the close button.
7. **The close cross sits step 6 from the top and right edge.** The arrows stay where they
   were.
8. **The drawer's tab icon is Entypo's `dots-three-vertical`**, in gold; Share's is Feather's
   `share-2`.
9. **A chosen item in a single-choice list can't be pressed**, as today, so it doesn't shrink.
10. **The softer chosen outline also reaches the legend**, which uses the same colour.
11. **Colour scheme 2, which isn't used, keeps its face colours**, and gets the same menu
    colours as scheme 1.

**No chips: chosen things go back to the half-height highlight** (the user, 2026-12-19, after a
first look at the build, decided on boards drawn the same day on the canvas's "Redesign: to build
(5d, 5e)" page). The chips lost some of the old menus' character, so:
- A chosen item in a list is bold `#222` text on the half-height pink highlight, opaque, with no
  jump in size. The band is as wide as the words, plus a little at each end, as the value under a
  menu's title has always been.
- A key-menu row is one choice, so its band runs unbroken from the first column's value to the
  second's, leaving out a fifth of each column at the ends (`columnWidth × 0.2`, as drawn).
- The drawer's choices stay white outlined buttons, so they still read as buttons. The chosen
  one has a 2 px `#222` outline and its word in bold on the same band, in place of a pink fill.
- **Rejected:** the band across the chip's full width, the whole touch area (an alternative row on
  the same page). The user preferred the band sized by the word.
- **Kept:** everything else in the restyle: solid text on the see-through ground, the column
  headings, the spaced-capital headings, the round buttons, the sizes and touch floor. **Share
  this setup** keeps its pink fill with a dark outline: it is an action, not a choice, and wasn't
  part of the decision.

In code, `OptionChip` became `OptionRow`, and `OptionHighlight` draws the band for `OptionRow`,
`OptionValue` and `DrawerChoice`. This replaces the 5c decisions below that a chosen item, and a
chosen drawer choice, is a chip.

**The band sat over the whole text in the lists, not its lower half** (the user's test build,
2026-12-19). React Native runs Yoga with all its errata on (`YogaLayoutableShadowNode.cpp`,
`YGErrataAll`). Under `AbsolutePercentAgainstInnerSize`, the band's `height: '45%'` was sized
against the space offered to `OptionHighlight`. In `OptionRow`, a row of fixed `tapSize` height,
that is the row's height, so the band grew to 45% of 46 px, the whole line. In the drawer and the
left column the highlight sits in a column, so the text sets its height and the band was right.
This was reproduced with `yoga-layout` 3: band top 0 and height 21 with the errata on, top 11 and
height 10 with them off. A plain column `View` around the highlight fixes every use, with the
errata on or off. Jest runs no layout, so no test can catch this.

**The hole numbers sat low, touching the draw cells** (the user, 2026-12-19; true since before
the redesign). The face's geometry is symmetric: each number's box is centred on the line
between the blow and draw rows, and Yoga centres the overflowing text in it. But the numbers
fill the gap. With rows `columnWidth` high and cells `dynamicSizes['8'] + ['5']`, the gap between
a blow cell and its draw cell is about 0.19 of a cell. The digits, 0.71 em high at 0.27 of a cell,
take about the same. So any offset in the font's line box shows as touching one cell. Android's
default font padding is deeper above the text than below it (Roboto: 0.13 em against 0.03 em),
which puts the digits about 0.04 em below centre, about a pixel. The fix: `includeFontPadding:
false` and `textAlignVertical: 'center'` on the numbers. iOS has no such padding; by SF's metrics
its digits were already centred. **Not checked on a phone.** Even centred, the numbers almost
touch both cells. Clear space either side would take smaller numbers or padded home rows (decided
alone, item 2). Both are the user's choice.

**What the user checks on a phone**, with a test build of both platforms (`docs/release-pipeline.md`,
"Running a test build"), Android and iPhone:

- Five tabs on the right, evenly spaced and centred: key and pozition, tuning, scales, the gold
  dots, the page number. Each still opens, and the page number still turns the page.
- Each of the four menus grows from its tab and shrinks back; its ground shows the face through
  it while its text and buttons are solid; the round arrows move between its lists, which slide
  in from the right, and hide at the ends; the round cross closes it. Everything shrinks a
  little while pressed.
- A chosen item in every list is bold on the half-height pink highlight, as the value under
  each menu's title is, and the list doesn't shift when the choice changes. In the drawer, the
  chosen choice is a white button with a dark outline and its word on the same band.
- The key menu: one highlight per row across both columns, the headings staying put as it scrolls,
  and the larger value centred under the title, in each of its three lists. Choosing a row
  changes the face.
- Tunings, valving and zoom; scales, chords and Clear all; quiz questions, several at once,
  Sync and Clear all: each takes effect as before. The scales menu has no Share.
- The drawer: each pair changes the face behind it while the drawer stays open, and its icon
  follows; Share opens the sheet, and its link and QR code work as before. Choosing Quiz and
  closing the drawer starts a quiz.
- The face: round bends, thin overblows and overdraws (the default major diatonic shows both), and
  every one still plays its note when tapped across the whole cell; lighter home rows, quieter
  hole numbers, pill-shaped degrees in the legend. Text is legible on the smaller phone.
- In every list, the chosen item's band covers only the lower half of its text, as in the drawer
  and under each menu's title.
- The hole numbers sit midway between the blow and draw cells, on both phones, upright too.
- After the merge, the widget's `/t/`, `/s/` and `/e/` pages at phone and sidebar sizes, with
  the new face.

### The redesign's boards, stage 5c, 2026-12-18

Stage 5c drew the drawer (5d), the menus and the restyle (5e) on the design canvas,
<https://claude.ai/artifact/CnaqHKM1dGhLDvMybpe3Wv> (slug `5f71d84a-b05e-4077-aae8-6e6d6b55c707`),
a private claude.ai artifact made from the Design type. Read it with the `claude-artifacts` tools'
`list_files` and `read_file`, giving the slug; `read_artifact` doesn't serve this kind of artifact.
Its files are under `project/`, and `project/canvas.json` says which board is on which page. **The page "Redesign: to build (5d, 5e)" holds only what is to be built**:
the app at rest (`BuildFace640`, `BuildFace844`) and the four menus at both sizes
(`BuildMenuKey`, `BuildMenuTunings`, `BuildMenuScales`, `BuildMenuDrawer`, each `640` and `844`).
The page "App redesign (5c)" is the working record: every option drawn and why each was taken or
dropped. Where this section and a board disagree, this section is the decision and the board is
wrong. The boards are interactive mock-ups in HTML: they show sizes, colours and layout, not code
to copy.

Read for the boards, 2026-12-18: the menus are `menu`, `menu-face`, `menu-access-open`,
`menu-access-close`, the `option-*` components and the three `menu-of-*` components in
`harpguru-core`: `menu-of-covariants` is the key and pozition menu (`MenuStates.CovariantMenu`),
`menu-of-tunings` the tunings menu (`MenuStates.LayoutMenu`), `menu-of-scales` the scales menu. Each menu is an option stack: a title on the left (`OptionLabel`), a list on the
right (`OptionList`, a `FlatList`), an up arrow at top left (the next list) and a down arrow at
bottom left (the previous one), hidden at the ends, and a close cross at top right. A chosen item is
drawn large and bold over a pink bar (`OptionValue`). The seven tabs are the three menus (grey icons:
`sliders`, `cog`, `linear-scale`), three toggles with gold icons (`MenuTabDisplayMode`,
`MenuTabFragmentation`, `MenuTabExperienceMode`) and the page number. Sizes come from
`reduce-to-staticsizes.ts`: the long edge over 750, times golden-ratio steps (step 5 is 6.854, 6 is
11.09, 7 is 17.944, 8 is 29.034, 9 is 46.979, 10 is 76.013, 11 is 122.989).

**Decided with the user, 2026-12-18:**

- **"The three yellow tabs" are the three gold toggles**: degrees or pitches, octave groups, and
  explore or quiz. The three menus keep their tabs.
- **5d, the tabs:** five tabs, each 0.18 of the screen height instead of 0.14 (`menuStashedScale`):
  key and pozition, tuning, scales, the gold drawer, and the page number. The drawer's tab has a gold
  icon where the gold toggles were: three gold dots, as on the boards (agreed 2026-12-18).
- **5d, the drawer is a full-screen menu like the others**, grown from its tab as today, titled
  "Display", with no arrows (one page). Its rows are centred top to bottom. Each row has an icon tile
  (the old tab's gold icon on dark grey, following the state as the tab's did), a label, and a pair
  of choices: **Notes as** Degrees or Pitches, **Octaves** Split or Joined, **Mode** Explore or Quiz.
  Then a thin rule and a full-width **Share this setup** button, which opens the existing share
  sheet. **Share leaves the scales menu**, whose third list goes. An unchosen choice is white
  with a 1 px `#aaa` border and regular weight; the chosen one is the pink chip (since 2026-12-19,
  white with a dark outline and its word on the half-height highlight: see "The redesign built"
  above). Choosing
  leaves the drawer open, so the face can be seen changing behind it; Share opens its sheet
  over it, as from the scales menu today. Both agreed by the user, 2026-12-18.
  Rejected: a panel of its own (Drawer A's first form, unlike the other menus); a fan of the old
  buttons (Drawer B); every menu as a side panel; the drawer in today's menu style (it showed how
  constraining that style is, hence the restyle below).
- **5d, every menu is restyled, with the same layout and still full screen.** The ground stays see-through
  (`pageColor` at 85%), but the menu's own parts are fully opaque. Today the whole menu, text
  included, is drawn at `overlayOpacity`, so that becomes the ground's alone.
  - **Left column:** the title in bold `inertOutline` grey, its current value under it on today's
    half-height pink highlight, at items' size (below), regular weight, `#444`. In the key and pozition menu the value is larger and semi-bold, and
    centred under the title. Title and value share one wrapper as wide as the title, centred inside
    it, as `OptionLabel`'s `alignItems: 'center'` does today. The left column is 0.38 of the
    menu's width, 0.30 in the drawer.
  - **Right column** (its chips replaced by the half-height highlight, 2026-12-19: see "The redesign
    built" above): a chosen item is a solid pink chip (`harpguruPink`) with a 2 px dark border
    (`#222`), bold dark text, the style chosen for the link dialogs' buttons on 2026-11-17. Other
    items are plain text in `#444`, regular weight. No jump in size. A chip means "this can be pressed"; the
    left column never uses one.
  - **The key and pozition menu:** a row is one choice, so **one chip spans both columns**. The
    columns are wider, and headings sit above them, pinned when the list scrolls. They replace
    the two labels either side of the columns and say what those said, per list
    (`useLeftColumnLabel`, `useRightColumnLabel`): Position and Song key in the harp key list,
    Song key and Harp key in the position list, Harp key and Position in the song key list.
  - **Headings** (the `OptionBreak` titles, the column headings): uppercase text, letter-spaced (0.06 em),
    bold, `#555`, and a 1 px `#ddd` rule after it, in place of the italic word and dark bar.
  - **Arrows and the close cross:** dark grey (`#555`) round buttons with a soft shadow and thick
    gold (`harpguruGold`) glyphs, the tabs' pairing. Same places as today.
  - **Movement unchanged:** menus grow from their tab; lists slide in from the right (A10, below).
- **5d, sizes come from the app's scale** (the user, 2026-12-18), with in-between sizes made by adding
  two steps, as a harp cell is `dynamicSizes['8'] + dynamicSizes['5']`. The two must not be
  neighbours: neighbouring steps sum to the next step exactly. At 640 and 844 wide:

  | Part | Steps | 640 | 844 |
  | --- | --- | --- | --- |
  | Headings | 7 | 15.3 px | 20.2 px |
  | Items, drawer labels and choices | 7 + 4 | 18.9 px | 25.0 px |
  | Superscripts in items | 6 + 4 | 13.1 px | 17.2 px |
  | Menu titles | 8 | 24.8 px | 32.7 px |
  | The key menu's value | 8 + 5 | 30.6 px | 40.4 px |
  | The key menu's column width | 11 + 5 | 110.8 px | 146.1 px |
  | Drawer icon tiles; glyphs in buttons | 9; 8 | 40.1; 24.8 px | 52.9; 32.7 px |
  | Drawer choice buttons, least width | 10 + 8 | 89.6 px | 118.2 px |
  | Corner radius of buttons | 6 | 9.5 px | 12.5 px |
  | **Everything tappable, least size** | **9 + 5** | **45.9 px** | **60.6 px** |

  The last row is the touch floor: the smallest size that is 44 px or more on a 640-wide screen,
  the smallest assumed (a 360 × 640 Android phone; the iPhone SE is 667). It applies to the list items,
  the key menu's rows, the drawer's choices, the Share button, the arrows and the cross. Not checked:
  the app's minimum iOS and Android versions, and so whether a narrower screen is supported. Sizes
  grow with the screen on large phones, as today (the user, 2026-12-18). Small spacing (gaps of a few
  pixels) and border widths may stay fixed.
- **5d, pressing:** list items, the drawer's choices, Share and the round buttons shrink when pressed, as
  every button has since 5f.1 (`useScaleAndCallbackOnTap`, A1), in place of today's dimming of
  option items. Agreed by the user, 2026-12-18.
- **5e, the harp face** (in `harpguru-core`, so the widget gets it with its next deploy). Sizes are
  fractions of a note cell, `s`:
  - **Bends: circles**, 0.84 `s` across, centred where a full cell would be. The touch area stays a
    full cell.
  - **Overblows and overdraws: a note cell squashed to half its height** (`s` wide, 0.5 `s` high, the
    note cell's corners), with the same full-cell touch area. The model already tells them apart:
    harpparts' `InteractionIds` has `OverBlow1`, `OverBlow2`, `OverDraw1` and `OverDraw2` apart from
    the bends, and `harpguru-core` derives a full interaction matrix for each harp face
    (`reduce-harpstrata-to-fullinteractionmatrix`). Valved bends (`ValvedBlow1`,
    `ValvedDraw1`) look exactly like bends (the user, 2026-12-18).
  - **Hole numbers: "home rows, lighter".** Today's grey container around the blow row, the numbers
    and the draw row stays, lighter (`#f1f1f1` on the boards, against today's `#ddd`), with padding
    0.1 `s` and corners 0.3 `s`. Numbers 0.27 `s` but never under 10 px, regular weight, `#666`. Gaps still split the
    octave groups.
  - Rejected: the brass comb (off the app's palette, and it draws the eye to the numbers, which
    should be quiet); a soft band; numbers alone.
  - **Also on the boards, agreed 2026-12-18 by the user ("I like them all"):** note cells' corners
    at 0.26 `s`; their text semi-bold; a softer border on chosen cells (black at 55%); the legend's
    degrees drawn as pills. Build them.
- **5b's animations:** A7 (the scale flash) and A8 (the quiz question) keep today's flash: it works
  and has character. A10 (moving between lists) keeps today's slide from the right: it keeps apart
  lists that each scroll up and down. A9 and A12 stay parked with 5f.2.

**Not drawn:** the menus at the iPhone's smaller landscape sizes, and every menu's first frame as it
grows from its tab (the boards approximate the growth with a scale from the tab's centre).

### 5f's first small release, 2026-12-17

Stage 5f's first release, on `178-first-fixes` from `master` at `1ce58e32` (#198, the review),
cut as v19.1.0 with `harpguru-core` at 14.1.0. It does what the review's "What the user decided"
lays out: F1, F2, F4, W1, and A1, A2 and A4 with W3.

**Passed on both phones, 2026-12-18**: the user's test build of the branch, on an Android phone
and an iPhone, through every check in the list at the end of this section. Merged the same
day as #199 and tagged v19.1.0; Release, Beta App Review and the widget's deploy all succeeded
for the merge commit `54288e05`.

- **F4 agreed, 2026-12-17, by the user: no limit.** Every `Gesture.Tap()` now sets
  `maxDuration` to an hour (`tapMaxDuration`), in practice none; Android reads the setting as a
  32-bit integer, which an hour fits. Sliding the finger off still cancels: a tap gesture sets
  `shouldCancelWhenOutside(true)` (gesture handler 3.3.0's `tapGesture.ts`), and its distance
  limits are off by default.
- **A1 and A2, with W3.** `useScaleAndCallbackOnTap` no longer takes an inflation, or goes
  through React state: the tab or cross shrinks to 0.9 (`pressedScale`) over 0.1 s in the
  gesture's `onBegin`, on the UI thread, and returns in `onFinalize`. The menu tab's scale was
  its tap value *plus* its counter scale, so a shrink had to become a product: resting size
  `1 + labelCounterScale`, times the tap value, which is the same size at rest.
- **A4, with W3.** A cell's scale is a shared value in `useTapRerenderLogic`, set in `onBegin`:
  straight to 0.9, then back to 1 over 0.1 s with the old easing. It is applied in `HarpCell`'s
  own `Animated.View`; `HarpCellAccessible` lost its, and `useTapAnimationValue` is deleted.
  The colour still waits for a re-render, as the review expected. The 0.1 s timer that returns a
  cell from tapped to untapped stays, though the animation no longer needs it: W2 looks at it.
  The 323 cells in five snapshot files changed only by that wrapper, checked with `git diff -w`.
- **W1.** `HarpGuruPage` memoises its five children that take no props: the legend, the harp
  faces, the zoom slider, the toggle flusher and `CallbackOnSourceGlobalProps`. The review's
  count, re-run: opening a menu redraws 0 cells, and closing it 0, against 70 each.
  `harp-guru-page.test.tsx` now holds that as a test, and was
  seen to fail, with 70, against the old page.
- **F1.** The slider's offset is set with a 0.15 s `withTiming` (`slideSnapDuration`) when a drag
  ends, to the snapped hole, and in an effect whenever its bounds change, which covers a zoom
  changed from elsewhere. The drag itself is untouched, and still runs in JavaScript (W6).
- **F2.** The question's spelling is picked in a `useMemo` on the question, so once per question.
  A question repeated straight after itself keeps its spelling.

**What the user checks on a phone**, with a test build of both platforms (`docs/release-pipeline.md`,
"Running a test build"): the tabs and close crosses shrink a little while touched and open their
menu on release; a cell drops a little and grows back, and changes colour as before; a tap held
for several seconds still counts, and one slid off the cell or tab before lifting doesn't; menus
open as before; the zoom slider snaps to a hole when let go, and moves when a tuning with more
or fewer holes is chosen; a sharp or flat quiz question keeps its spelling as it fades. The
widget's `/s/` pages get the new cell feedback with the deploy that follows the merge.

### The performance and animation review, stage 5b, 2026-12-17

A reading of `harpguru-core` at v19.0.0, plus a count of component renders per action taken in
Jest. **Nothing was changed, and nothing was watched or timed on a phone.** "Seen in the code"
means exactly that; the user's eye settles the rest. The choices go in "What the user decided",
below, once made.

**In short:** the animations themselves already run on the UI thread, apart from the zoom
slider's drag. What can delay them is the React work before they start: every one waits for a
re-render, and opening a menu first redraws the whole harp face. One small change removes most
of that. The reading also found three faults, F1 to F3, and a time limit worth lengthening,
F4; none of those is a matter of taste.

#### Faults

- **F1. The zoom slider no longer snaps.** Let go between two holes and the grey slider stays
  where the finger left it, though the harp face snaps to a hole; the next drag then starts with
  a jump. A change of zoom from elsewhere (a new tuning, say) doesn't move it either. Since
  v15.0.0: `59b1d01a` (August 2024) replaced a value rebuilt on each render, at the snapped
  position, with `useSharedValue`, which uses its argument only on the first. Fix: set the value
  when the bounds change, with a short slide into place. Not seen on a phone yet.
- **F2. A quiz question can change its spelling as it fades.** `notify-of-quiz-question.tsx`
  picks sharp or flat with `Math.random()` while rendering, and the question re-renders as its
  fade-out starts. Seen in Jest: a question shown as G♯ became A♭ 1.5 seconds later, for the
  half-second fade. It happens to about half of the sharp or flat questions. Fix: pick once
  per question.
- **F3. The quiz keeps running on a harp face that isn't showing.** Start a quiz, switch to the
  other harp face, and the first goes on asking and answering: about 1,040 cell renders a
  minute, until the quiz is turned off. `isScreenFree` looks only at menus, not at which page
  is displayed. Fix: pause it, and ask a new question on return.

#### Every animation, for the user to judge

Each wants one of: **keep, tone down, replace, remove**. The last column is this review's view.

| | What you see | In the code | View |
| --- | --- | --- | --- |
| A1 | **Tap a tab on the right edge:** its icon balloons, then shrinks back | Aims for 7 times its resting size. A quick tap (0.1 s) reaches about 4 times, and takes 0.4 s to settle; a long press gets the full 7 | **Replace**: overblown. Shrink slightly (0.9) on touch, return on release |
| A2 | **Tap a menu's close cross:** it balloons too | Aims for 5 times; a quick tap reaches about 3 | **Replace**, the same as A1 |
| A3 | **Open or close a menu:** the panel grows out of its tab to fill the screen, while the other tabs slide off the right edge | 0.3 s, eased both ends | **Keep**, though 5d's drawer may replace it |
| A4 | **Tap a cell:** it changes colour, drops at once to half size and grows back | 0.5 to 1 in 0.1 s; the drop itself isn't animated | **Tone down**: start from 0.85 to 0.9. Half size is a lot on the app's most repeated action |
| A5 | **A second after tapping a cell:** every other cell with that note changes colour at once, with no movement | Waits for 1 s without another tap, then snaps | **Too subtle, and late**: shorten the wait once W2 is done, and give the others a brief colour fade |
| A6 | **The legend down the left:** the colour slides in from the left, and back out | 0.2 s | **Keep**: quick and clear. It shares A5's wait |
| A7 | **Your notes make up a scale or chord:** the screen flashes pink, the harp face whites out, and the name grows from 1 to 2 times, then on to 3 as it fades | About 1 s in all, over the whole screen, each time the notes match a new scale | **Tone down**: it hides the harp face just after you touched it. A small label that fades in and out at a fixed size |
| A8 | **A quiz question:** the same flash, held longer | 0.5 s in, held 1 s, 0.5 s out | **Tone down**: keep it large, since it is the question, without the pink or the growing |
| A9 | **Change harp face (1/2):** face 1 drops off the bottom to show face 2 beneath, and rises back | 0.3 s. Coming back, nothing is visible for about the first 0.07 s, since the page first crosses nine screens' distance out of sight | **Keep, and fix the late start**; or slide both faces, so it reads as moving between two |
| A10 | **The up and down arrows inside a menu:** one list slides off to the right while the next slides in from the right, crossing it | 0.3 s, with a fade | **Replace**: the arrows point up and down but the lists move sideways. Move them up and down |
| A11 | **Tap an option in a list:** it dims while touched; the new choice turns large and bold at once | Dims to 20%; no transition | **Keep**: at most a lighter dim |
| A12 | **The link dialogs:** fade in and out. Their buttons don't react to touch at all | The system's fade; `Pressable` has no pressed style | **Keep the fade; add a pressed state**, matching A1's |
| A13 | **No animation at all:** degree or pitch, octave groups, a new key or tuning, zoom | Everything snaps | **Leave**, unless one feels abrupt; a short fade at most |

**The pattern across them:** touch feedback comes in four kinds (a balloon, a half-size drop, a
dim, nothing). One kind everywhere, small and immediate, would do more for the app's feel than
any single fix. Durations are already close to the norm; it is the distances that are large.

**Not an animation, but the same moment:** a tap held for over half a second is ignored, on
cells and tabs alike. The icon or cell reacts, then reverts, and nothing happens. Half a second
is the gesture library's default, read in its Android and iOS source. With many older users, a
longer limit on `Gesture.Tap()` (`maxDuration`) is worth it. Call it **F4**.

With the phone's "reduce motion" setting on, all of these jump to their end: Reanimated follows
that setting by default.

#### Work the app needn't do, ranked

| | Finding | Measured | Fix, and its size |
| --- | --- | --- | --- |
| W1 | **Opening or closing a menu redraws the harp face before anything moves.** `menuState` lives in `HarpGuruPage`, and its children aren't memoised | 70 of 70 cells, on opening and on closing | `React.memo` on the children that take no props. Tried in Jest on three of them: **70 cells became 0**. Small |
| W2 | **Every tap redraws every cell, twice.** Each cell reads the whole list of pending taps and the whole list of active degrees | 70 cells when the finger lifts, and 74 a second later, when only 3 had changed | Have each cell select only whether *its own* degree is pending or active. Medium. Needed before A5's wait can shorten |
| W3 | **Touch feedback starts on the JavaScript thread.** A tap crosses to JavaScript, sets state and re-renders before the scale starts | All tabs, close crosses and cells, by reading | Set the shared value in the gesture's `onBegin`, on the UI thread. Small for tabs, and done with A1; medium for cells, whose colour is React state |
| W4 | **The hidden quiz**: F3 | about 1,040 cell renders a minute | F3's fix. Small |
| W5 | **Closed menus redraw their lists** when the notes or the display mode change | 2 lists and 19 options per change of notes; 5 and 76 for degree or pitch | Hold a closed menu's lists still until it opens. Medium; leave it to 5d, which rebuilds the menus |
| W6 | **The zoom slider's drag runs in JavaScript**, by the old `PanGestureHandler` | by reading | `Gesture.Pan()` on the UI thread, with F1's fix. Medium |
| W7 | **The derived state is recomputed on every tap**, then again after its own update | 1 run on a tap, 2 on the update; 1 to 3 ms in all, on a desktop | Leave it: small, and the one place every field is derived |
| W8 | **Each tab computes its slide and scale twice**, in `Menu` and in `MenuAccessOpen`, which uses one value of six | 8 spare animated values per tab | Pass the value down. Small; leave it to 5d |

Counts are for one 10-hole harp face of 70 cells, blank ones included; a second one is always mounted behind it.
Counting renders says what work is done, not what it costs on a phone.

**Budget for 5d and 5e, proposed:** opening the drawer redraws no cells; a tap redraws only the
cells whose note changed; touch feedback starts without waiting for a re-render; and no
animation lasts over 0.3 s, quiz questions aside.

**A phone measurement isn't needed first.** The counts prove the waste and can prove the fixes,
so the development build, and the unchecked question of React Native DevTools from this container,
can both wait. Optional, on Android: "Profile HWUI rendering" bars while opening a menu, before
and after W1.

**Proposed order for 5f**, with the user's choices below: F1, F2, F4, W1, and A1, A2 and A4 with
W3, as one small release before 5d; then W2 with A5, A9 and A12; A7, A8 and A10 once chosen in
5c; W5 and W8 inside 5d; W6 whenever the slider is next touched.

#### How the counts were taken

Save this as `packages/harpguru-core/src/render-counts.test.tsx`, run `npx jest
src/render-counts` there, and delete it, or make it a real test in 5f. It isn't typed, so `yarn
tsc` would refuse it. Gestures and Reanimated are mocked: it counts renders, and times nothing.

```tsx
import { act, render } from '@testing-library/react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import React from 'react'

const mockCounts = {}
const mockCounted = (path, name) => {
  const actual = jest.requireActual(path)
  const counted = (props) => {
    mockCounts[name] = (mockCounts[name] ?? 0) + 1
    return actual[name](props)
  }
  return { ...actual, [name]: counted }
}
jest.mock('@expo/vector-icons', () => new Proxy({}, { get: (_, key) => key === '__esModule' ? false : () => null }))
jest.mock('./components/harp-cell', () => mockCounted('./components/harp-cell', 'HarpCell'))
jest.mock('./components/menu-access-open', () => mockCounted('./components/menu-access-open', 'MenuAccessOpen'))
// Required, not imported: an import is hoisted above mockCounted
const { HarpGuru } = require('./components/harp-guru')
const { HarpCell } = require('./components/harp-cell')
const { MenuAccessOpen } = require('./components/menu-access-open')

test('renders per action', () => {
  jest.useFakeTimers()
  const { UNSAFE_getAllByType: all } = render(<HarpGuru />)
  const log = []
  const count = (label, action) => {
    Object.keys(mockCounts).forEach((name) => delete mockCounts[name])
    act(action)
    log.push(`${label}: ${JSON.stringify(mockCounts)}`)
  }
  // Page 2 is drawn first, so page 1's seven tabs are 7 to 13, top to bottom
  const tapTab = (index) => () => all(MenuAccessOpen)[7 + index].props.openCloseMenu()
  const cell = all(HarpCell).filter((c) => c.findAllByType(GestureDetector).length).pop()
  const tap = () => cell.findByType(GestureDetector).props.gesture.handlers

  count('open a menu', tapTab(0))
  count('close it', tapTab(0))
  count('finger down on a cell', () => tap().onBegin({}))
  count('finger up', () => tap().onEnd({}, true))
  count('a second later', () => jest.advanceTimersByTime(1200))
  count('degree or pitch tab', tapTab(3))
  jest.useRealTimers()
  console.log(log.join('\n'))
})
```

The other figures came from the same file with more components counted: the quiz's by stepping
the fake clock through a minute 100 ms at a time, W1's by wrapping `HarpFaces`, `ActivityLegend`
and `CallbackOnSourceGlobalProps` in `React.memo`. The tap sizes are computed from Reanimated
4.7.1's default spring.

#### What the user decided

*2026-12-17, after trying them on a phone.*

- **F1, F2 and F4 are confirmed** as described, and **F3** too, though the user isn't sure it is
  a problem. So F3 isn't fixed for its own sake: W2 should remove most of its cost, so count its
  renders again after W2, and ask the user then.
- **F4 was probably deliberate at first**, as a way to cancel a tap; the user isn't sure it
  helps. *Agreed later the same day, at the start of 5f: no limit at all.* Proposed then: lengthen the limit, since sliding the finger off before
  lifting already cancels a tap (`Gesture.Tap()` fails outside its view, read in the library's
  source; not tried on a phone), and is how the phones' own buttons cancel.
- **The views on A1 to A6, A9 and A11 to A13 are accepted.**
- **A5 must not hurry the quiz**: the user values the wait there as time to find the next note.
  Read in the code: it needn't. A5's one-second wait (`use-regular-flush-buffered-activity-toggles.ts`)
  is off during a quiz, which has its own timers in `use-quiz-question-cycle.ts`: 5 seconds for a
  first answer, and 3 more after each right one. Leave those alone. But outside the quiz the same
  wait also stops a half-entered scale from being named, so shortening it would set off A7 more
  often: give the naming its own one-second wait.
- **A7, A8 and A10 wait for 5c**: the user wants to see each beside today's version before
  choosing.
- **A9: fix the late start only**, not slide both faces (the user, 2026-12-18).
- **W2 is parked, with A5 and F3's recount, 2026-12-18**: after 5f.1 the app responds well on
  both phones, and W2 is the riskiest change left. The roadmap's 5f.2 bullet says what unparks
  it.

### 19.0.0 merged, and no ITMS-90725, 2026-12-17

5a merged as #197 and was tagged v19.0.0. No ITMS-90725 email followed its iOS upload (the
user), which confirms what the test build's `.ipa` showed: built with Xcode 27.1 and the iOS
27.1 SDK, so Apple's April 2027 requirement is met. Not yet known: what the Play Console's R8
recommendation says once 19.0.0 is in production.

### 18.8.0 in production clears the DEX warning, 2026-12-16

The user, 2026-12-16: 18.8.0 is in production on Android, and the Play Console's red warning
on the production summary has gone. That is the DEX optimisation warning (Play's deadline,
February 2027), so R8 with shrinking and obfuscation, without optimisation, was enough to clear
it. Whether a release on a testing track alone would have cleared it isn't known: the user
looked only after promotion. Two recommendations remain, against release 18.8.0:

- **"Your app uses deprecated APIs or parameters for edge-to-edge"**, as before. Its source is
  still unchecked.
- **"Improve your app's memory and performance with R8 optimisation"**, naming three things:
  optimisation isn't enabled, resource shrinking isn't enabled, and the Android Gradle plug-in
  should be 9.0 or higher.

v19.0.0 (stage 5a) settles two of the three, by its bundles' metadata
(`BUNDLE-METADATA/com.android.tools.build.gradle/app-metadata.properties` and
`BUNDLE-METADATA/com.android.tools/r8.json`):

| Bundle | Android Gradle plug-in | R8 optimisation |
| --- | --- | --- |
| 18.8.0's R8 test build | 8.12.0 | off |
| 19.0.0's test build (versionCode 50) | 9.2.1 | on |

Resource shrinking stays off in both: `app.json` sets only `enableMinifyInReleaseBuilds`. Turning
it on is `enableShrinkResourcesInReleaseBuilds: true` beside it, and wants its own test build,
since resources looked up by name at runtime are its risk. Neither recommendation has a deadline.

### 18.8.0's iOS release never reached App Store Connect, 2026-12-10

Found because `beta-review.yml` for the R8 merge (run 48094767779) timed out twice, on
2026-12-08 and 2026-12-09, each time after its full 90 minutes: "no build of 18.8.0 in External
Testers yet". The facts are the user's, read from App Store Connect and EAS on 2026-12-10; a
session here sees neither, and the job logs need a GitHub sign-in.

- **The release built, and its upload failed.** EAS's iOS build of `f22a03e5`, 18.8.0 build
  49 on the `production` profile, succeeded on 2026-12-08. Its auto-submission failed in
  "Upload to App Store Connect", after "Reading App information for Apple app identifier",
  with "App Store Connect returned an unexpected server error … verify whether the requested
  operation completed in App Store Connect before trying again." Nothing retried it.
- **App Store Connect holds no build 49.** Its 18.8.0 is build 48, the R8 branch's test
  build, in the internal group only, as the `internal` profile intends; 19.0.0's test build
  is 50, likewise. So 18.8.0 has no build in External Testers, and none in Beta App Review,
  on iOS.
- **The test build coming first was not the cause**, though 18.8.0 was the first release
  with that order: the error is Apple's, at upload.
- **Nothing in the pipeline noticed.** `release.yml` queues with `--no-wait`, so it finished
  green and tagged; the failure showed only as `beta-review.yml` waiting for a build that
  would never come, and its message says to re-run, which can't help. A failed submission is
  on EAS, under the project's submissions.
- **Recovery:** resubmit build 49 with the `production` profile (EAS's submission retry, or
  `eas submit -p ios --id <build id> --profile production`), then re-run `beta-review.yml`;
  its wait finds the newest 18.8.0 build in External Testers, which build 49 then is. The
  artifact is kept 27 days from 2026-12-08.
- **Not recovered, by the user's choice on 2026-12-10**: 18.8.0 adds nothing an iPhone user
  sees, so it isn't released on iOS. 19.0.0 is released on both platforms instead.

### Expo 57 to 58: what the upgrade brings, checked 2026-12-09

**The upgrade, done 2026-12-09 on `178-expo-58`.** Lint, `tsc` and every workspace's tests
pass with the baseline's counts (covariance 30, parts 176, strata 41, core 318 and 1 skipped,
widget 15); `expo-doctor` passes 20/20; the widget exports at 1.8 MB with no fonts. What it
took, beyond the pins:

- **`npx expo install expo@^58.0.0 --fix` crashed** (yarn, `SIGABRT`) after writing the app's
  dependencies but before its devDependencies, which were set by hand to the versions it had
  printed, as were the widget's. Checked afterwards: `npx expo install --check` says both
  apps' dependencies are up to date, and `--fix` re-run with
  `NODE_OPTIONS=--max-old-space-size=8192` completes and changes nothing but TypeScript, which
  is held at 5.9 in both apps by `expo.install.exclude`. The cause of the crash wasn't found;
  a larger heap is the first thing to try if it recurs. `harpguru-core`'s pins are always by
  hand, since Expo's tools don't read it; Yarn installed one copy of each.
- It also added config plugins for `expo-font`, `expo-status-bar` and `expo-web-browser`
  to `app.json`: reverted, since the app uses none of them and `expo-doctor` passes without.
- **React Native 0.88 publishes its types only through `exports`**, which
  `moduleResolution: "node"` ignores: `tsconfig.base.json` now resolves as `bundler`, as
  Expo's own base config does. The stricter types needed `Linking.getInitialURL()`'s
  `undefined` handled, and three test mocks corrected.
- **Gesture handler 3 throws if a `GestureDetector` has no `GestureHandlerRootView` above it**,
  in development builds and tests, not in release builds or on the web. The app and
  `StandaloneHarpFace` have one; tests drawing part of the harp face alone now render through
  `renderInGestureRoot`. Their 16 snapshots gained only that outer view, checked with
  `git diff -w`.
- **`react-test-renderer` came from `jest-expo` 57 and not 58**, so `harpguru-core` declares
  it. Jest 30 is hoisted, so `harpguru-core` and the domain packages run on it too, and it
  rewrote every snapshot file's header link.
- **Yarn 1 hoisting broke the widget's export**: with two `@babel/helper-compilation-targets`
  (7.28.6 and 7.29.17), `lru-cache` 5 was nested under the older only, and the nested newer
  copies reached the root's `lru-cache` 10, so the worklets Babel plugin failed with
  `_lruCache is not a constructor`. Deduplicated to 7.29.17 in `yarn.lock`, then reinstalled
  from clean.

**v19.0.0's test builds, checked 2026-12-10**, from the user's dispatch of "Test build" on
`178-expo-58` at `e43e8982`; the `.aab` and `.ipa` were copied in by the user.

- **Both work on a device**, by the user's first pass on an Android phone and an iPhone on
  2026-12-10, and through the full R8 step 4 list on both, later the same day.
- **No ITMS-90725 came with the iOS upload**, by the user. The `.ipa`'s `Info.plist` agrees:
  `com.jslog.harpguru` 19.0.0 build 50, `DTSDKName` `iphoneos27.1`, `DTXcode` 2710
  (`27A9275`, Xcode 27.1, EAS's `sdk-58` image), `MinimumOSVersion` 16.4, and a
  `UIApplicationSceneManifest` naming the generated `HarpGuru.SceneDelegate`. Apple's
  April 2027 requirement is met.
- **The `.aab`**: `com.jslog.harpguru` 19.0.0, version code 50, SDK 58.0.0. Native libraries
  as in 18.8.0: all 146 `LOAD` segments in the 64-bit libraries are `0x4000`, the bundle
  packs at 16 KB, and every library is r27b except `libc++_shared.so` (r27-beta1) and
  `libzstd-kmp.so` (r27).
- **R8 now optimises.** Its report (R8 9.2.14) has `isOptimizationsEnabled` true, with
  shrinking and obfuscation, and `noOptimizationPercentage` 25.74, `noObfuscationPercentage`
  25.24 and `noShrinkingPercentage` 25.39: about three quarters of the code in each category,
  against 18.8.0's 100% unoptimised. The code is one `.dex` of 5,731,468 bytes, against 18.8.0's
  7.8 MB in two; `proguard.map` is 48 MB. The unobfuscated share rose from 11.51%, which
  isn't explained; each category is still well above the 25% that Play's warning names as
  its threshold, if Play counts as R8 does, which isn't known.

The roadmap's "After Phase B" stage 5a, steps 1 and 2, on `178-expo-58` from `master` at
`2c54d46c`. Versions are from the npm packages themselves (`expo@58.1.2`'s
`bundledNativeModules.json`, the pins `npx expo install --fix` applies); the release notes
were read on 2026-12-09 and are cited where used.

**What moves.** npm's `latest` is `expo@58.1.2`; `canary` is 59.

| | Expo 57 (now) | Expo 58 |
| --- | --- | --- |
| `react-native` | 0.86.2 | 0.88.2 |
| `react`, `react-dom` | 19.2.3 | 19.3.0 |
| `react-native-reanimated` | 4.5.1 | 4.7.1 (peers: RN 0.86–0.88, worklets 0.13.x) |
| `react-native-worklets` | 0.10.1 | 0.13.0 |
| `react-native-gesture-handler` | ~2.32.0 | **~3.3.0, a major** |
| `react-native-safe-area-context` | ~5.7.0 | ~5.11.1 |
| `react-native-screens` | ~4.26.0 | ~4.31.0 |
| `react-native-web` | ~0.21.0 | ~0.21.4 |
| `jest-expo` | ~57.0.4 | ~58.0.16, **built on Jest 30** |
| `@react-native/jest-preset` (`harpguru-core`) | 0.86.2 | 0.88.2, still Jest 29 |
| `expo-*` modules | ~57.x | ~58.x |

Node: React Native 0.88 wants `^22.13 || ^24.3 || >=26`; the container has 24.19.0.

**The iOS 27 SDK is settled by this upgrade.** EAS's build infrastructure page
(<https://docs.expo.dev/build-reference/infrastructure/>) gives SDK 58's default iOS image as
`macos-tahoe-26.6-xcode-27.1` (Xcode 27.1 RC), against SDK 57's `macos-tahoe-26.5-xcode-26.6`.
`eas.json` names no image, so SDK 58 builds with Xcode 27 and needs no `ios.image`. Expo's
SDK 58 notes (<https://expo.dev/changelog/sdk-58>) say iOS 27 needs the UIKit scene life
cycle, which prebuild now generates; this app has no native directories and no custom
`AppDelegate`, so it is generated for us. Whether ITMS-90725 stops is checked on the test
build's upload.

**R8 optimisation turns on, which bears on Play's DEX deadline.** The bare template that
prebuild works from (`expo-template-bare-minimum`) differs on exactly the line the R8 section
suspected: 57.0.36's `android/app/build.gradle` uses `proguard-android.txt` (which says
`-dontoptimize`), 58.0.38's uses `proguard-android-optimize.txt`, and its `gradle.properties`
sets `android.enableMinifyInReleaseBuilds=true` by default. So a 58 build should report
`isOptimizationsEnabled` true in `r8.json`, where 18.8.0's was false. That may help clear the
DEX warning, and is also new risk: optimisation inlines and removes more than shrinking does,
so code found by reflection is likelier to break. The R8 step 4 device list applies in full.
`app.json`'s explicit `enableMinifyInReleaseBuilds: true` stays: it now restates the default.

**Gesture handler 3 keeps the legacy API this app uses**, read from `react-native-gesture-handler@3.3.0`'s
`src/index.ts`:

- `PanGestureHandler`, `PanGestureHandlerGestureEvent`, `TouchableOpacity`,
  `GestureHandlerRootView`, `Gesture` and `GestureType` are still exported under their names.
- `GestureDetector` is now v3's, and hands a legacy `Gesture.Tap()` (a `BaseGesture`) to the
  old detector (`src/v3/detectors/GestureDetector.tsx`), so the tap logic keeps working.
- **`FlatList` changed meaning**: the name now exports v3's new `FlatList`, and the old one is
  `LegacyFlatList`. `option-list.tsx` imports `FlatList`, so menu scrolling changes
  implementation silently. Either take the new one and test the menus, or import
  `LegacyFlatList` to keep this upgrade to one change; the menus' scrolling is a device check
  either way.
- `jestSetup.js` is still at the package root, where `harpguru-core/jest-setup.js` reaches
  for it.
- **A conflict to resolve:** gesture handler's own compatibility table (its getting-started
  page, read 2026-12-09) gives 3.3.x as supporting React Native up to 0.87, not 0.88; 3.4.x and
  3.5.x support 0.88. Expo 58.1.2 still pins `~3.3.0`, and 3.3.0 is the only 3.3 release.
  Unresolved: Expo's pin is what Expo tested, and `expo-doctor` will flag a departure.

**React Native 0.87 and 0.88 touch little here** (<https://reactnative.dev/blog/2026/08/11/react-native-0.87>,
<https://reactnative.dev/blog/2026/10/19/react-native-0.88>):

- 0.87 removes `InteractionManager`, Modal's `animated` prop, `StatusBar`'s `backgroundColor`
  and `translucent`, the `Touchable` root export and the `NativeMethods` types, and makes the
  strict TypeScript API the default, so deep imports from `react-native/Libraries/*` are type
  errors. A search of `apps/` and `packages/` finds none of them: `App.tsx` uses only
  `<StatusBar hidden />`, and the link dialogs' `Modal` uses `animationType`. `yarn tsc` is the
  check for the stricter types.
- 0.88 says it has no user-facing breaking changes. Event dispatch becomes web-based by
  default, "the touch responder system is unchanged", and `useWindowDimensions` updates under
  the scene life cycle, which the harp face's sizing relies on. Both are device checks.
- `ImageBackground` is deprecated; not used.

**Reanimated 4.7 and worklets 0.13.** `runOnJS` and `runOnUI` are still exported by
Reanimated 4.7.1, and worklets 0.13.0 exports both `runOnJS` and `scheduleOnRN`; the nine
uses in `harpguru-core` need no change. Pin both exactly, in the app and `harpguru-core`, as
before. The release notes for 4.6 and 4.7 weren't found; Reanimated 4.8, already out, drops
React Native 0.86, which is a reason not to drift past Expo's pin.

**Jest.** `jest-expo@58` depends on Jest 30's packages (`babel-jest`, `@jest/globals`,
`jest-environment-*` at `^30`) and accepts `jest` `^29 || ^30`. The app and the widget test
through `jest-expo`; `harpguru-core` tests through `@react-native/jest-preset` 0.88.2, which
is still on Jest 29, and the domain packages use the hoisted `jest`. With Yarn 1 hoisting,
which Jest the root gets is the thing to watch at install; decided on what installs cleanly,
and recorded then. `react-test-renderer` 19.3.x exists for `@testing-library/react-native` 7.

**Expo Go.** Expo's SDK 58 post (2026-10-15) says Expo Go for 58 would reach the stores
"within a few weeks"; not checked since. The test build is the trustworthy check either way.

**The root's `app.json` and `eas.json` are leftovers, and nothing reads them.** Added in
`adc9a15e` (the zustand conversion), with EAS project `e81e29f5-…` and package
`com.jslog.root`, against the app's `74089c1e-…` and `com.jslog.harpguru`. No workflow,
script or document refers to them: `release.yml` and `test-build.yml` run `eas build` with
`working-directory: apps/harpguru-expo-boilerplate`, and the root scripts all go through
`yarn workspace`. Deleted in 5a, with the user's agreement on 2026-12-09.

**From the last upgrade's plan** (`git show a89ffe4d:EXPO_57_UPGRADE_PLAN.md`), the traps
that still apply: pin Reanimated and worklets exactly, in both the app and `harpguru-core`,
or Yarn 1's hoisting resolves a mismatch silently; keep Reanimated and gesture handler in the
app's own `dependencies`, or the build crashes on open; review snapshot changes one by one
rather than `jest -u`; reinstall from clean. Its §3.8 splash migration is already done.

### The creator tag: what the logs can count, 2026-12-08

Checked for the roadmap's "After Phase B", item 3, against this repo's `master` at `a11ac753`
and a clone of `harpguru-cloud` at `537fa6d`. Item 3 says what was decided from it.

- **`harpguru-cloud` needs no change for a tag to be logged.** The request logs carry
  `cs-uri-query` (`infra/lib/request-logs-stack.ts`); the viewer-request function leaves the
  query alone and keeps it across its `www` and trailing-slash redirects
  (`infra/lib/functions/viewer-request.js`); and the cache key ignores the query, so a tag
  can't split the cache.
- **A browser's first load is logged with the query as written.** The pages correct their
  address afterwards, with `history.replaceState` and no request.
- **Every page drops unknown keys when it corrects its address**, a tag included: `/s/`, `/e/`
  and `/t/` all write back a query built from what they read (`setup-page.tsx`,
  `embed-page.tsx`, `tuning-page.tsx`, through `address.ts`). So a bookmark, a reload or an
  address copied from the browser carries no tag. The embed's "open in the app" link is
  built from the setup, and carries none either.
- **Coming back through the original link is logged again every time**, and the logs, with
  no IP address and no cookie since 2026-11-27, can't tell a new visitor from a returning one.
  They count opens, not people.
- **An open straight into the app is never logged.** With the app installed, iOS and Android
  hand a `/s/` link to it without a request to harpguru.com. Only "open in the browser" is
  seen: the app passes the link's own query, a tag included, to `/s/web`
  (`use-incoming-setup-link.ts`).
- **The app can't carry a tag today**: `Setup` has no field for one, and the share button
  writes `writeSetupQuery`'s canonical query.
- **`c` is reserved**, in the URL format table below and the header of `setup-url.ts`, and a
  test pins that it is read by nothing and never written back.

### Apple's iOS 27 SDK notice, 2026-12-08

Apple's email to the owner after 18.8.0's TestFlight upload, read by the user on 2026-12-08;
a session here can't see App Store Connect.

- **18.8.0 build 48 was delivered, with a warning, ITMS-90725**: "This app was built with
  the iOS 26.5 SDK. Starting April 2027, iOS and iPadOS apps must be built with the iOS 27
  SDK or later, included in Xcode 27 or later, in order to be uploaded to App Store Connect
  or submitted for distribution." Delivery succeeded, so it blocks nothing until April 2027.
- **The SDK comes from EAS's build image, not this repo.** `eas.json` names no `image` for
  iOS, so EAS picks its default for Expo 57, which carried Xcode with the iOS 26.5 SDK. The
  roadmap's "The iOS 27 SDK for App Store uploads" says what is left to find out.
- **Which upload it was isn't certain.** The test build of `178-r8` included iOS, by the
  user's choice, as well as the release; both are 18.8.0, and iOS build numbers are counted
  apart from Android's version codes, so build 48 doesn't say which. It doesn't matter: both
  were built the same way.

### R8, and what 18.7.0 in production showed, 2026-12-07

The roadmap's "After Phase B", item 2's last step, and the start of "R8 and Play's DEX
optimisation warning". The Console's words are the user's, read on 2026-12-07; a session here
can't see the Console.

- **18.7.0 is in production**, by the user's report on 2026-12-07.
- **The 16 KB notification hasn't come back.** The last one is dated 17 November 2026, before
  18.6.0 was built, and it appeared only in the Console's unread notifications, never on the
  dashboard, by the user's reading. Nothing has come for 18.6.0 or 18.7.0. Play never named a
  library, so this doesn't prove which change cleared it, but with the r25c library gone from
  18.7.0's bundle (the next section) nothing is left to trace. `libc++_shared.so` and
  `libzstd-kmp.so` stay untraced unless a notification returns.
- **The DEX warning still shows, against 18.7.0**: "DEX code optimisation is below our
  threshold … Obfuscation (1%) … Percentages under 25% in any category of your app may impact
  your visibility and publishing capabilities on Google Play." Expected: 18.7.0 changed
  nothing about R8. **Its deadline is February 2027**, by the user's reading; the day wasn't
  given.
- **One recommendation is left, of two**: "Your app uses deprecated APIs or parameters for
  edge-to-edge". "Remove resizability and orientation restrictions" is gone, though 18.7.0 kept
  `"orientation": "landscape"`. The cause isn't known; nothing here changed it.
- **Why no release ran R8, confirmed.** `npx expo prebuild --platform android` (run locally on
  `178-r8`, then deleted) generates an `android/app/build.gradle` whose release build type sets
  `minifyEnabled` from the Gradle property `android.enableMinifyInReleaseBuilds`, defaulting to
  `false`. Nothing set it.
- **The fix, on `178-r8`**: `expo-build-properties` `~57.0.24`, installed with
  `npx expo install`, and in `app.json`'s plugins with `android.enableMinifyInReleaseBuilds:
  true`. Prebuild then writes `android.enableMinifyInReleaseBuilds=true` to
  `gradle.properties`. The option names were checked in the installed package's
  `build/pluginConfig.d.ts`, not taken from memory. `enableShrinkResourcesInReleaseBuilds` is
  left off: it removes resources that look unused, React Native finds some images by name at
  run time, and one change per release is the rule 18.7.0 kept.
- **Cut as v18.8.0** (the app's package at 11.3.0), with #193's `harpstrata` fix (11.3.0)
  alongside, which is JavaScript and leaves the Android build alone. **A test build comes
  first**, before the PR merges, checked on an Android device as the roadmap's R8 step 4
  lists. The user first chose to skip it and test in open testing, then chose the test build
  the same day: otherwise the first R8 build anyone used would be the one open testers got,
  and a failure there would cost a version (`docs/release-pipeline.md`, "An abandoned
  release still burns a version").
- **18.8.0's test build works on Android**, by the user's test on 2026-12-08, through the
  roadmap's R8 step 4 list.
- **18.8.0's test build bundle, checked 2026-12-08**: `com.jslog.harpguru` 18.8.0, version
  code 48, SDK 57.0.0. Native libraries as in 18.7.0: all 122 `LOAD` segments in the 64-bit
  libraries are `0x4000`, the bundle packs at 16 KB, and every library is r27b except
  `libc++_shared.so` (r27-beta1) and `libzstd-kmp.so` (r27).
- **R8 ran.** The code is two `.dex` files of 7,269,872 and 577,988 bytes, about 7.8 MB,
  against 18.7.0's 21.5 MB in three.
  `BUNDLE-METADATA/com.android.tools.build.obfuscation/proguard.map` is there, 24.6 MB (2.8 MB compressed), for Play to de-obfuscate crash reports. The whole
  `.aab` is still about 61 MB against 18.7.0's 59 MB: the code is a small part of it, and the
  mapping file and the native libraries' debug symbols in `BUNDLE-METADATA` (23.7 MB
  compressed) are uploaded to Play but never reach a device. 18.7.0's metadata wasn't listed,
  so the 2 MB difference isn't fully accounted for.
- **R8 shrank and obfuscated, but didn't optimise.** Its own report in the bundle,
  `BUNDLE-METADATA/com.android.tools/r8.json` (R8 8.12.14), has `isShrinkingEnabled` and
  `isObfuscationEnabled` true and `isOptimizationsEnabled` false, with
  `noObfuscationPercentage` 11.51, `noShrinkingPercentage` 11.59 and
  `noOptimizationPercentage` 100.0. So about 88% of the code is now obfuscated, against
  Play's 1%. Optimisation is off because, it is believed, Expo's generated `build.gradle`
  uses the `proguard-android.txt` defaults, which say `-dontoptimize`, rather than
  `proguard-android-optimize.txt`; not checked. Whether Play's warning also counts
  optimisation isn't known: the warning as recorded names only obfuscation.

### Android's 16 KB memory pages, and what else the Play Console flags, 2026-11-29

The roadmap's "After Phase B", item 2. The Play Console's own words, read by the user on
2026-11-29; a session here can't see the Console.

- **The warning isn't about alignment.** The notification reads: "Your app is compiled for 16
  KB devices, but some of its libraries were compiled using an older Android NDK version that
  can still cause crashes". So the bundle passes the alignment test the roadmap's step 3
  describes, and a check of `LOAD` alignment alone would look like a pass. What it flags is
  the NDK that built some libraries. It names neither the libraries nor a version code.
- **Production holds 18.4.0, version code 38**, uploaded 23 September and active. It is a
  release of the Expo 57 and React Native 0.86 stack that every release from v17.0.0 to
  v18.6.0 shares. So, by the roadmap's step 2, 18.6.0 almost certainly carries the same
  libraries, and promoting it clears nothing: check its bundle, then fix.
- **The deadline is 2027-02-01.** Android's developer guide,
  <https://developer.android.com/16kb-page-size>, read 2026-11-29: "Starting February 1, 2027,
  if your app updates don't support 16 KB memory page sizes, you won't be able to release
  these updates." It covers apps targeting Android 15 (API 35) and up, on 64-bit devices.
  Google's May 2025 blog post gave 2025-11-01, which no longer applies. Play accepting
  v18.5.0's and v18.6.0's uploads therefore says nothing about whether they comply.
- **A second test, besides each library's alignment**: how the bundle packs them.
  `bundletool dump config --bundle=<aab> | grep alignment` should print `PAGE_ALIGNMENT_16K`;
  `PAGE_ALIGNMENT_4K` means the APKs Play builds from the bundle hold 4 KB-aligned libraries,
  whatever the libraries themselves say. From the same guide.
- **18.6.0's release bundle, checked 2026-11-29**: `com.jslog.harpguru` 18.6.0, version code
  45, Expo SDK 57, target SDK 36, downloaded by the user from EAS. Both of Google's tests pass.
  Every `.so` under `base/lib/arm64-v8a/` and `base/lib/x86_64/` has `LOAD` alignment
  `0x4000`. `BundleConfig.pb` has `uncompress_native_libraries` on, with alignment `2`, which
  is `PAGE_ALIGNMENT_16K` in bundletool's `config.proto` (it was written by bundletool 1.18.1).
  There's no Java here for `bundletool`, so the file was decoded as raw protobuf against
  `config.proto`'s field numbers.
- **The NDK that built each library** is in its `.note.android.ident` note, read with
  `readelf -p .note.android.ident` (`objcopy` from this container's x86 binutils can't
  extract it from arm64 files, so use `readelf`). Both 64-bit ABIs agree: 18 libraries were built with r27b, from
  React Native, Hermes, Fresco, Expo and the gesture, screens, Reanimated and worklets
  modules. `libc++_shared.so` was built with r27-beta1, and `libzstd-kmp.so` with r27. One
  library is older: **`libandroidx.graphics.path.so`, built with r25c**, from
  `androidx.graphics:graphics-path:1.0.1`. r27 is the first NDK with 16 KB support, so this
  is the likely subject of the warning, but Play doesn't name it, and Google doesn't say
  which NDK version Play treats as old.
- **It comes from a dependency the app never uses.** The bundle's
  `BUNDLE-METADATA/com.android.tools.build.libraries/dependencies.pb` lists 189 Maven
  libraries. `graphics-path` arrives through Jetpack Compose (`ui-graphics` 1.11.0-beta02),
  which `@expo/ui` 57 asks for, and `@expo/ui` is a dependency of `expo-router` 57. The app
  lists `expo-router` because the Expo starter template did in July 2024, and nothing has
  ever imported it. At v16.0.0 it was `expo-router` 6, under Expo 54, so the Expo 57 upgrade
  for v17.0.0 is when it brought Compose in. Removing it on `178-16kb-pages` removes
  `@expo/ui` and `expo-glass-effect` too, and leaves no installed Expo module asking for
  Compose. React Native's screens and safe-area modules stay: the app lists them itself.
- **R8's baseline: 18.6.0's code is four `.dex` files**, `base/dex/classes.dex` to
  `classes4.dex`, of 13,548,352, 10,469,640, 10,409,588 and 6,019,692 bytes, about 40 MB, with
  no obfuscation mapping in `BUNDLE-METADATA`.
- **18.7.0's test build passes, checked 2026-11-30**: `com.jslog.harpguru` 18.7.0, version
  code 46, from `178-16kb-pages` with `expo-router` removed. `libandroidx.graphics.path.so` is
  gone, leaving 20 libraries per ABI. Every library is r27b except `libc++_shared.so`
  (r27-beta1) and `libzstd-kmp.so` (r27), both as in 18.6.0. All 122 `LOAD` segments in the
  64-bit libraries are `0x4000`, and the bundle packs at 16 KB. **The code halved without
  R8**: three `.dex` files of 9,803,276, 10,291,436 and 1,400,880 bytes, about 21.5 MB,
  against 18.6.0's 40.4 MB in four. Compose was about half the app's code. This is R8's
  baseline now, not 18.6.0's.
- **Both 18.7.0 test builds work on devices**, Android and iOS, by the user's test on
  2026-11-30.
- **Merged 2026-11-30, as #191.** The merge, `eeac4c10`, ran three workflows, read from
  GitHub's public API the same evening:
  - `release.yml`, run `46520880189`, 21:50:14 to 21:51:22 UTC, success: queued the EAS
    builds with `--no-wait` and pushed the `v18.7.0` tag. The builds' own results, and the
    version code Play gives the release build, are on EAS, not in the run.
  - `beta-review.yml`, run `46521084131`, 21:51:26 to 22:08:56 UTC, success: waited for the
    iOS build of 18.7.0 and submitted it for Beta App Review. A success can also mean the
    build was already submitted; the run's log, which needs a sign-in, says which. Apple's
    verdict is not recorded here.
  - `deploy-widget.yml`, run `46520880307`, 21:50:14 to 21:51:25 UTC, success: set off by the
    change to `yarn.lock`, not by any page. The widget's export was checked on the branch
    beforehand, and built as before, at 1.8 MB.
- **Whether the warning clears**: no notification since 17 November, with 18.7.0 in
  production; see "R8, and what 18.7.0 in production showed, 2026-12-07".
- **The Console's "View details" on the 16 KB notification opens Android vitals**, which
  shows a different issue: "DEX code optimisation is below our threshold", with
  obfuscation at 1%, against bundle 38. "Percentages under 25% in any category of your app may
  impact your visibility and publishing capabilities on Google Play … optimise your app by
  the deadline." The deadline's date wasn't on that page. The likely cause is in the repo:
  `app.json` has no `expo-build-properties` plugin, so release builds run without R8, which
  shrinks and obfuscates the Java and Kotlin code. Turning it on is a change to every Android
  build and can break code that relies on reflection, so it wants a test build used on a
  device. The roadmap's "R8 and Play's DEX optimisation warning" plans it.
- **Two recommendations on the same page, not requirements**: "Your app uses deprecated APIs
  or parameters for edge-to-edge", and "Remove resizability and orientation restrictions in
  your app to support large screen devices". The second is `"orientation": "landscape"` in
  `app.json`, which is deliberate: the harp face is laid out for landscape.

**How to check an Android bundle.** No Java is needed. Unzip the `.aab` into a new, empty
directory and run these from inside it:

```bash
# which app and version this is: expect com.jslog.harpguru and the version being checked
python3 -I -c "import json;c=json.load(open('base/assets/app.config'));print(c['android']['package'],c['version'],c['sdkVersion'])"
# the version code, the number the Play Console shows
python3 -I -c "import re;d=open('base/manifest/AndroidManifest.xml','rb').read();m=re.search(rb'versionCode\x1a(.)',d,re.S);print(d[m.end():m.end()+m.group(1)[0]].decode())"
# alignment of every LOAD segment in the 64-bit libraries: expect 0x4000 (16 KB) or more
for f in base/lib/{arm64-v8a,x86_64}/*.so; do readelf -lW $f | awk '/LOAD/{print $NF}'; done | sort | uniq -c
# the NDK that built each library: expect r27 or newer
for f in base/lib/{arm64-v8a,x86_64}/*.so; do echo "$(readelf -p .note.android.ident $f | grep -oE 'r[0-9]+[a-z]?(-beta[0-9])?' | head -1) $f"; done | sort
# how the bundle packs them: these bytes are optimizations.uncompress_native_libraries
# { enabled: true, alignment: PAGE_ALIGNMENT_16K } in bundletool's config.proto
python3 -I -c "print('16K' if bytes.fromhex('120408011002') in open('BundleConfig.pb','rb').read() else 'NOT 16K: decode BundleConfig.pb')"
```

To find which Maven library a `.so` comes from, decode
`BUNDLE-METADATA/com.android.tools.build.libraries/dependencies.pb` against bundletool's
`app_dependencies.proto`. Its `library_dependencies` seem to include Gradle's version
constraints, so a chain read upward from a library can run backwards (it showed `activity` →
`activity-compose`). Read which library declares the dependency, not a chain.

### Phase B step 5: the privacy notice, and no IP addresses in the logs, 2026-11-27

Asked for by the roadmap's Phase D bullet "A privacy notice for harpguru.com, which shouldn't
wait for the rest of this phase" (#187). Built and deployed from harpguru-cloud's
`1-privacy-notice`, as its Phase B step 5; the detail is in its `docs/plans/phase-b.md`.

- **The notice is live at `https://harpguru.com/privacy`.** Link to that exact address from the
  pages' chrome and the app: CloudFront maps `/privacy` to the file, and only that path. The
  landing page and the site's 404 page link to it already. It names the user as controller and
  gives `contact@harpguru.com`, both the user's choices; wording approved by the user. Not legal
  advice.
- **What the ICO says a notice must hold**, read 2026-11-27 from its "right to be informed"
  guidance, and covered: who the controller is and how to contact them; the purposes; the
  lawful basis, and for legitimate interests, what the interests are; how long data is kept;
  the rights, with the right to object "brought to people's attention clearly and separately";
  and the right to complain to the ICO. A notice on the site is only enough if people are
  "proactively" made aware of it, which is what the links from the pages and the app are for.
  The ICO's head office moved from Wilmslow to Manchester in September 2026, so the notice
  links to its complaints page rather than giving an address. Its guidance is marked "under
  review" after the Data (Use and Access) Act.
- **The logs had three fields holding an IP address, not one**: `c-ip`; `x-forwarded-for`,
  which AWS's field reference says holds "the IP address of the viewer that originated the
  request" when a proxy is in between; and `c-port`, which means nothing without the address.
  All three are gone, leaving 31 fields. `cs(Cookie)` was already left out at step 3: the
  roadmap's bullet assumed it was still logged. The user agent and referrer stay, by the user's
  choice: Phase D needs them to filter bots and count embeds per partner site.
- **The country survives.** AWS documents `c-country` as "determined by the viewer's IP
  address", worked out at the edge, and nothing ties it to `c-ip` being logged.
  harpguru-cloud's `smoke-request-logs.sh` checked a real line: a request at 22:08 UTC, minutes
  after the deploy, landed within 6 minutes with no IP field and `c-country` `GB`. So the change
  took effect at once, well inside the 12 hours AWS allows.
- **A delivery's fields change in place.** `UpdateDeliveryConfiguration` takes `recordFields`,
  and CloudFormation updated the `AWS::Logs::Delivery` without replacing it, in 9 seconds.
- **The older files keep their IP addresses** and age out under the 90-day rule, the last by
  the end of February 2027: the user's choice, over deleting the first weeks of views. The
  notice says the addresses were recorded from 9 to 27 November 2026.
- **The rest is probably still personal data, weakly.** The ICO counts IP addresses as
  "online identifiers", and its test is whether data "on their own or in combination with other
  information… may be used to distinguish one user from another"; where unsure, "treat the
  information collected as though it is personal data". On a quiet site, a user agent, a
  country and a time to the second could single out a visitor. So the notice stays, and the
  lawful basis is legitimate interests. Dropping the user agent and referrer too would make the
  logs much harder to tie to anyone, at the cost above; the user chose to keep them.
- **No data protection fee is due yet.** The user took the ICO's fee self-assessment on
  2026-11-27, answering "not started trading", since nothing in Harp Guru earns money, and it
  concluded: "You don't need to pay a fee yet … Once you start trading you should retake this
  self assessment." **Retake it before anything earns money**, such as Phase D's affiliate
  links or a paid report.

### Phase B: the widget built, and checked under the live CSP, 2026-11-09

`apps/harpguru-widget`, built on `178-build-the-harp-face-widget`, which merges to `master`
as #182. The deploy workflow runs from `master` only, so its first run follows that merge.

**Where Phase B stands, 2026-11-11.** Handover steps 1 to 6 are built, and so is the pages'
first design. What is left, in order:

1. **Done.** `178-widget-shared-logic` merged into `178-build-the-harp-face-widget` on
   2026-11-10 (#183), and `178-widget-first-design` on 2026-11-11 (#184).
   - The first design is the roadmap's Phase B "The pages' first design", as drawn on the
     design canvas (<https://claude.ai/artifact/CnaqHKM1dGhLDvMybpe3Wv>, page "proposal",
     boards ending `B`; `R` is Restyle). It is a private claude.ai artifact: a session reads
     it with its Artifact tool, under the user's account. Built and checked under the CSP: the legend's
     bordered rows in `harpguru-core`; borders on chosen controls; the field-guide `/t/`,
     two columns from 1100px and one scrolling column below, with each key to reading the
     harp face in `reading-key.ts` and home holes from `home-holes.ts`; the tuning drawer,
     `tuning-drawer.tsx`; the one-line note on `/t/` and `/s/`, worded as the boards draft
     it; and the upright harp face (below).
   - A test build of the feature branch went to internal testers on 2026-11-11, through
     `test-build.yml`, for the user to see the legend in the app. Its verdict was
     never recorded; the legend shipped in v18.5.0, and is in every build since.
2. **Done: #182, `178-build-the-harp-face-widget`, merged into `master` on 2026-11-11.** That
   push ran two workflows: `deploy-widget.yml`, the first deploy, and `release.yml`, since the
   branch carries a release cut. Both succeeded, read from GitHub's public API:
   - `deploy-widget.yml`, run `43105566299`, 21:43:31 to 21:44:34 UTC: build 40 seconds,
     deploy 16, every step green, including the role assumption.
   - `release.yml`, run `43105566343`, 21:43:31 to 21:44:57 UTC: the version check, then
     `eas build … --auto-submit-with-profile production --no-wait` and the `v18.5.0` tag, on
     `feeebc4f`. `--no-wait` means the job only starts the EAS build, so its result is on EAS,
     not in the run. The user read it there: both builds started at 21:44 and succeeded as
     18.5.0 (40), iOS in 4 minutes 48 seconds and Android in 22 minutes 26 seconds, and both
     were submitted successfully, the user confirmed.
   - **A release goes with it: v18.5.0**, cut on the branch 2026-11-11 with the user,
     reversing that day's earlier decision, so that later test builds carry a new version.
     CI tags `v18.5.0`, builds on EAS and submits to open testing. The release carries
     `harpguru-core`'s bordered legend and the web resize fix, and no `associatedDomains`.
     The widget's first release is 1.0.0, not the 0.2.0 its bump rule gives, because this
     is where it goes live.
   - From this repo's container, a session can't see GitHub Actions (`gh` isn't installed).
     *GitHub's public API answered instead, `curl` on
     `api.github.com/repos/js-jslog/harpguru/actions/workflows/<file>/runs`, so only EAS needed
     the user.* Originally: **ask the user for both runs' results and dates**, the deploy and
     the release (the `v18.5.0` tag, the EAS build and its submission), and record them in this
     section. On
     "Not authorized to perform sts:AssumeRoleWithWebIdentity", see the handover's deploy
     workflow section.
   - The `/t/` presets go live as they are. A pozition removed later only sends an early
     bookmark to the tuning's first preset, so the live check is worth more than further
     review.
3. **Done 2026-11-11, from harpguru-cloud's container: the first deploy is verified, and #4 is
   deployed**, on harpguru-cloud's `1-aasa-browser-marker`, whose plan, `docs/plans/phase-b.md`,
   holds the detail. The checks, as asked:
   - verify the first deploy: the role assumed through the trust policy's exact subject, the
     pages bucket's objects (`w/…`, `s/index.html`, `e/index.html` and the 10 tuning pages)
     with their `Cache-Control`, the
     invalidation, and the live pages, `https://harpguru.com/t/major-diatonic`,
     `/s/?t=major-diatonic&k=C&p=2&s=blues`, `/s/web?…` and `/e/?…`, under the live CSP,
     with a slug without a page returning the site's 404;
   - confirm the request logs record those views;
   - ship #4, the AASA's `/s/*` becoming the exact path `{ "/": "/s/" }` (the marker
     section below). Nothing claims the links yet, so it can ship now;
   - confirm `assetlinks.json` carries the Play app-signing SHA-256, which step 7 relies on;
   - record the results in this section, on a branch off `master` in this repo, as the
     roadmap's "How the two connect" describes.

   What they found:
   - **The trust policy held on its first real test.** CloudTrail in `eu-west-2` has one
     `AssumeRoleWithWebIdentity`, at 21:44:22, by a `WebIdentityUser` named
     `repo:js-jslog/harpguru:environment:harpguru.com`, audience `sts.amazonaws.com`, for
     `harpguru-pages-deploy`, with no error.
   - **The bucket holds the 13 objects the contract asks for**, one bundle file, 1.8 MB,
     `public, max-age=31536000, immutable`, and twelve pages, each `no-cache`. The
     invalidation of `/e/*`, `/t/*` and `/s/*` completed at 21:44:30.
   - **No CSP violation on the live pages**, in headless Chromium 131 at 1280×720 and 390×844,
     listening for `securitypolicyviolation`, console errors and failed requests, on the four
     URLs above. Each loads the page and the bundle, and nothing else; headless Chromium
     skips the icon, `/icon.png`, which `curl` found served. `/t/no-such-tuning`
     is the site's 404. Framed from `http://localhost`, `/e/` is refused by
     `frame-ancestors 'self'` and `/s/` by `'none'`, `infra/lib/partners.ts` being empty.
   - **The request logs record every view**, query string included, about two minutes later.
     `cs-uri-stem` is the path the viewer asked for, so `/s/web` is counted apart from `/s/`.
   - **#4 is live**: deployed from the branch at 22:02, the served AASA's components are
     `[{"/":"/s/"}]`, and the site and pages smoke tests pass.
   - **`assetlinks.json` carries the fingerprint the user gave on 2026-11-06 as the Play app
     signing key**, `3A:52:4C:…:FC:11:92`, and Google's Digital Asset Links API returns it for
     `com.jslog.harpguru`. The app signing key, not the upload key, is the one phones see on
     Play's re-signed releases.
   - **The pages correct their own address after loading, as the URL format intends**, with
     `history.replaceState` and no request: `/t/major-diatonic` becomes `?p=2`, its first
     preset, and `s=blues` becomes `d=1,3b,4,5b,5,7b`. So the logs keep the URL as it was
     opened, which is what Phase D counts, and a link copied from the address bar afterwards
     is the canonical `d=` form.

   What surprised:
   - **Devices read the AASA from Apple's CDN, not from harpguru.com**:
     `https://app-site-association.cdn-apple.com/a/v1/harpguru.com`, with
     `Cache-Control: max-age=21600`. A minute after #4's deploy it still held `/s/*`; by
     2026-11-12 09:17 UTC it carried `[{"/":"/s/"}]`, the hours between unobserved. A later
     AASA change wants the same check before a device test.
   - **`no-cache` pages are kept for a second**, the minimum TTL of the managed
     `CachingOptimized` policy, then revalidated with S3: a `RefreshHit` when unchanged.
   - **The pages' HTML carries `<meta httpEquiv="X-UA-Compatible" …>`**, the JSX spelling,
     which browsers ignore. Harmless, since the header it would set is obsolete, but it is a
     sign the template's head is written as JSX props; `http-equiv` is the attribute.
4. **The app changes (step 7): built on `178-app-deep-links`, and device-tested on both
   platforms on 2026-11-29: deep links work end to end.** What was asked, on a branch off
   `master`:
   - the share button, which writes the setup on screen with `writeSetupUrl` and draws its
     QR code on the device. A QR library is a new dependency, not yet chosen (since chosen:
     `toqr`, below);
   - `associatedDomains` with `applinks:harpguru.com`, and an Android intent filter with
     `android:autoVerify="true"` matching `android:path="/s/"` exactly, so the marker
     `/s/web` falls outside both;
   - the picker that opens a link, offering harp face 1, harp face 2 or the browser, built
     to list any number (the roadmap's open question on more than two harp faces). "Open in
     the browser" opens the same parameters at `/s/web`;
   - checking every incoming URL with `readSetupUrl`, which refuses `/s/web`. Whether the
     app's own paste or scan should accept `/s/web` is still to decide;
   - the share button and the picker are app UI in `harpguru-core`, so it takes a version
     bump.

   What was built, and decided with the user on 2026-11-12:
   - **The QR library is `toqr`**: 13.6 KB, no dependencies, MIT, by an Expo maintainer,
     and already in `yarn.lock` through `@expo/cli`. It returns the module grid, which the
     app draws as one `View` per dark run of a row, so no SVG native module.
   - **Share is a third page of the scales menu**, after the scales and the quiz
     questions, for now: the scales stay the menu's first page. An eighth tab on the right edge was too much risk for existing users: seven tabs
     fill 98% of the height. The likely later home is a drawer gathering the three yellow
     tabs, with share in it.
   - **Paste or scan accepting `/s/web` is left for when paste or scan is built.** The app
     has neither; step 7 only takes links from the operating system, and those refuse
     `/s/web`.
   - **"Open in the browser" hands over the link's own query, unchanged**, at `/s/web`, not
     the canonical rewrite, so the logs count what the link said.
   - **The dialogs' design, settled 2026-11-17 on the design canvas**, page "App link
     dialogs": buttons pink with a dark border and dark text (white on the app's pink is
     1.4:1); text of 21 px and more and buttons at least 56 px tall, for the app's many
     older users; and each dialog shows the setup in full, its name, four facts and the
     twelve degrees as the legend draws them, beside the choices or the QR code.
     The app turns off the phone's own text size, `allowFontScaling={false}`, and the
     dialogs follow it; respecting it app-wide is a bigger job, planned since 2026-11-29 in
     the roadmap's "App menus and readability".
   - **The privacy notice is linked, as step 5 asked**, 2026-11-27: "Links open
     harpguru.com · Privacy notice" at the foot of both dialogs, and a "Privacy" link
     beside the "Deliberately simple" note on `/t/` and `/s/` and beside an embed's
     attribution. The widget's next deploy, on the merge, puts it on the pages.
   - **A harp face that takes a link is switched to Explore**, since a quiz would hide the
     setup, and any cell taps still waiting to be applied are dropped.
   - `expo config --type introspect` shows the generated entitlement,
     `applinks:harpguru.com`, and one `VIEW` filter with `android:autoVerify="true"` on
     `https://harpguru.com` at `android:path="/s/"`. `MainActivity` is `singleTask`, so a
     link arriving while the app runs reaches the `url` listener.

   **The device test, 2026-11-29**, by the user, on an Android phone and an iPhone, each
   with a `test-build.yml` build of the branch at v18.6.0, which carries the larger dialogs
   and the privacy links. Links were tapped from a note or a message, since neither platform
   opens an app for a URL typed into the browser's address bar. All passed on both:
   - `https://harpguru.com/s/?t=major-diatonic&k=C&p=2&s=blues` opens the app and the picker;
   - the same query at `/s/web` stays in the browser;
   - a QR code of the `/s/` link, scanned with the phone's camera, opens the app and the
     picker;
   - the picker and the share sheet fit and read well;
   - "Privacy notice" in either dialog opens `https://harpguru.com/privacy` in the browser.

   An earlier, informal Android test on 2026-11-13 also covered a link shared from the app
   to WhatsApp and opened from there, with the app closed and with it open, into either
   harp face and into the browser.

   - **A link without the slash, `/s?…`, behaves differently on each platform, and both are
     fine.** On Android it lands in the browser, through CloudFront's redirect to `/s/?…`. On
     an iPhone it opens the app and the picker. The likely reason is that iOS compares the
     path with its trailing slash removed, so `/s` matches the AASA's exact path `/s/`; not
     checked against Apple's documentation. `readSetupUrl` accepts the path without the
     slash, so the picker shows the right setup. Only a hand-typed link can lack the slash,
     so nothing was changed for it.
   - **The first iOS test build failed to sign**, 2026-11-28: the App Store provisioning
     profile lacked the Associated Domains entitlement, and a CI build can't make a new one.
     The user regenerated the certificate and profile with `eas credentials`, signed in to
     Apple; they expire on 2027-11-28. `docs/release-pipeline.md`, "iOS signing: what CI
     can't do", has the steps.

   **Merged 2026-11-29, as #186, and Phase B is complete.** The merge, `caea1d5c`, ran three
   workflows, all green, read from GitHub's public API by harpguru-cloud the same evening:
   - `release.yml`, run `46316212014`, 22:09:49 to 22:11:06 UTC: queued the EAS builds with
     `--no-wait` and pushed the `v18.6.0` tag. The builds' own results are on EAS, not in
     the run.
   - `beta-review.yml`, run `46316346489`, 22:11:08 to 22:19:25 UTC: found the iOS build of
     18.6.0 in the external group and submitted it for Beta App Review. Apple's verdict is
     not recorded here.
   - `deploy-widget.yml`, run `46316212165`, 22:09:49 to 22:10:48 UTC. The live bundle,
     uploaded 22:10:44 UTC, carries the `harpguru.com/privacy` link, and
     `https://harpguru.com/privacy` returned 200, both checked with `curl`.

   harpguru-cloud recorded Phase B's close in its `docs/plans/phase-b.md`. What follows, and
   in what order, is in the roadmap's "After Phase B: the order, settled 2026-11-29", whose
   first item, promoting v18.6.0 to production, is the user's: until then only testers
   have the share button.

Also open: **a copied `/s/web` address never opens the app.** After "open in the browser"
the page's address stays at `/s/web`, so a teacher who copies it from the address bar shares
a link that opens in the browser for everyone. A fix would be on the widget's side, such as
writing `/s/` when the address is corrected. Not decided.

Also open: **Harmonic minor's draw 6 and 10** want checking against the maker's layout
before it gets a page; a fix there is a `harpparts` change, and reaches the app too.

- **The widget needs nothing beyond the CSP harpguru-cloud serves.** Checked in headless
  Chromium 158 against the laid-out export, served with the pages' CSP exactly as the
  handover gives it and with the viewer-request function's path mapping: `/s/`, `/s/web`,
  `/e/` and three `/t/` pages, at 1280×720, 1024×600, a 390×844 phone held upright and a
  320×400 sidebar. No CSP violation, no console error. Cell taps toggle on `/s/` and do
  nothing on `/t/`; a `/t/` preset rewrites the address without a reload; a bad parameter is
  corrected in place.
- **Store links and the attribution are plain links**, which a CSP doesn't govern. The pages'
  icon is the site bucket's `/icon.png`, the one file they use from outside `/w/`.
- **The bundle is 1.8 MB, 390 KB gzipped, and carries no fonts.** The full app's export is
  6.2 MB with 4 MB of `@expo/vector-icons` fonts. The widget imports `harpguru-core/standalone`,
  a second entry that leaves out the app and its menus, because Metro doesn't tree-shake; with
  nothing importing the icons, Expo emits none. The roadmap's bundle trim needed nothing more.
- **Expo's `experiments.baseUrl: "/w"` puts the bundle at `/w/_expo/static/js/web/…`**, in
  the HTML and on disk alike, with `web.output: "single"`. The layout script refuses an export
  that references anything outside `/w/`.
- **The object keys are as the contract asks**: `w/…`, `s/index.html`, `e/index.html` and a
  `t/<slug>/index.html` for each tuning with a page, 10 at first, so 13 objects in all.
  The handover expected 51 tuning pages; see "what `/t/` offers" for the narrower start. A
  slug without a page gets the site's 404. Each tuning page names its bare `/t/<slug>` as
  canonical; the two shells carry `noindex`.
- **The deploy workflow is `.github/workflows/deploy-widget.yml`.** It runs on a push to
  `master` that touches the widget, the packages, `yarn.lock` or itself, and on dispatch. It
  builds without credentials, then deploys in the `harpguru.com` environment. Three passes
  rather than two: the bundle files, then the pages with `--delete` and the invalidation
  of `/s/*`, `/e/*` and `/t/*`, then `--delete` for the bundle files no page names any more.
  That way no page is ever served naming a file that is missing.
- **Node can run the packages' TypeScript for build scripts, through a hook.** Node 24's type
  stripping fails on them twice: extensionless relative imports, and types imported without
  `import type`. `apps/harpguru-widget/scripts/ts-hooks.mjs` resolves the first and puts each
  `.ts` file through Babel's TypeScript preset for the second. No new dependency.

### Phase B: the open-in-browser marker, decided 2026-11-09 (unblocks harpguru-cloud #4)

**The marker is the path `/s/web`.** A setup link is always `https://harpguru.com/s/?<params>`,
path exactly `/s/`. When the app's link picker is answered "open in the browser", the app
opens the same parameters at `https://harpguru.com/s/web?<params>`.

- **Android can't exclude by query parameter on most phones.** `<uri-relative-filter-group
  android:allow="false">`, which can match a query, is "only supported on Android 15 (API
  level 35) and higher. They are ignored and have no effect on lower Android versions"
  (Android's manifest reference, read 2026-11-09). Dynamic App Links, the `assetlinks.json`
  route with `"exclude": true`, are Android 15+ with Google services too. So a path marker.
- **No new behaviour is needed.** The app's intent filter, still to be written in Phase B's
  app changes, will match `android:path="/s/"` exactly, which ignores the query, so `/s/web`
  falls outside it. CloudFront already maps
  `/s/<anything>` to `s/index.html`, so `/s/web` serves the same shell, and the page treats
  both paths alike. In the request logs, `/s/web` also counts the opens the app handed to the
  browser.
- **harpguru-cloud's #4 becomes one change to the AASA file:** the `/s/*` component becomes
  `{ "/": "/s/" }`, an exact path. An AASA `/` pattern ignores the query unless a `?` matcher
  is given, so `/s/?<anything>` opens the app and `/s/web?<anything>` does not. Ship it
  before, or with, the app release that adds `associatedDomains`; until then nothing claims
  the links. *Shipped 2026-11-11, before the app; see "Where Phase B stands".*
- **A hand-typed `/s?…` is redirected by CloudFront to `/s/?…`.** The app and the widget only
  ever write `/s/?`. *Corrected by the device test on 2026-11-29:* this was expected to open
  in the browser on both platforms, and does on Android, but an iPhone opens the app for it
  before any request is made, apparently treating `/s` as `/s/`. Both are safe; see "Where
  Phase B stands", item 4.

### Phase B: the URL format, decided 2026-11-09

One parameter vocabulary for `/s/`, `/s/web`, `/e/` and `/t/<slug>`. QR codes get printed, so
it can only grow: a key's meaning never changes, and an unknown key is ignored.

| Key | Meaning | Values | Default |
| --- | --- | --- | --- |
| `t` | tuning (`/s/`, `/e/`; `/t/` takes it from the path) | a slug from the frozen table in `harpparts` | `major-diatonic` |
| `k` | harp key | `A Bb B C Db D Eb E F Gb G Ab`; sharps, written `%23`, read as their flats | `C` |
| `p` | pozition | `1`–`12` | `2` |
| `d` | active degrees, comma separated | `1 2b 2 3b 3 4 5b 5 6b 6 7b 7`; empty for none | none |
| `s` | a named scale, expanded to its degrees; ignored when `d` is present | a slug from the frozen scale table | none |
| `m` | display | `degree`, `pitch` | `degree` |
| `v` | valving | `half` | not valved |
| `c` | creator tag: **reserved** 2026-12-08, read and written by nothing yet | undecided | none |

- **Reading is lenient, writing is canonical.** Values are read case-insensitively. A bad
  value falls back to that key's default, and the page corrects the address bar with
  `history.replaceState`. Written URLs put the keys in the order above, always carry `t`,
  `k`, `p` and `d` on `/s/` and `/e/`, and carry `m` and `v` only when not the default.
- **A bare `#` ends the query.** `k=F#` is read as `F`, and every key after it is lost, in
  the browser and in `readSetupUrl` alike. Nothing written ever contains a sharp; only a
  hand-typed link can, and it gets the wrong key rather than an error.
- **`readSetupUrl`, for the app, accepts `/s/` only, and refuses `/s/web`.** *As built, "`/s/`"
  means harpguru.com or `www`, any letter case, with or without the trailing slash.* `/s/web` is the
  app's own hand-off to the browser. Whether the app's paste or scan should accept it too is
  for the app changes to decide.
- **The defaults are permanent too**, since a URL that omits a key means its default.
- **Tuning slugs are a frozen table, not derived from the names.** `TuningIds` values are
  display strings that may be reworded; a slug never changes once shipped. Built-in slugs are
  `[a-z0-9-]+`; any other `t` value is reserved for Phase C's custom tunings.
- **`ScaleIds` is a numeric enum**, ordered by declaration, so it can't go in a URL either;
  scales get a frozen slug table of their own.
- **`d` is why `/s/` accepts any real setup**: a teacher's hand-toggled selection that is no
  named scale still round-trips.
- **`/t/` reads only `p` and `m`**, and accepts only its tuning's presets (below). `k` is fixed
  at `C` for now; a `/t/` URL without `k` means `C`, so adding keys later breaks nothing.

### Phase B: what `/t/` offers, decided 2026-11-09

Narrower than the roadmap's "short list of keys, pozitions, display modes and scales". A tuning
page exists to make a tuning understood, not to configure one, so:

- **10 tunings have a page at first, not 51:** Major diatonic, Country, Natural minor,
  Melody Maker, Paddy Richter, Power Bender, Power Draw, Wilde, and the 12- and 16-hole
  chromatics, among the ones most players own. Harmonic minor waits: its data has A on draw
  6 and 10 where the maker's layout may have A♭, and a page that might be wrong costs more
  than a missing one. It gets a page once its reeds are checked. The list is the keys of
  `tuning-presets.ts`. Setup links and embeds still take any of the 51, and every slug is
  frozen in `harpparts`, so a page is added with one table entry. Decided 2026-11-09, with
  the user.
- **One harp key, C.** In degree display the harp key changes nothing on the face, and in
  pitch display C is the most readable key. The derived song key is shown as text, in the
  app menus' words ("Harp key C · 2nd position · Song key G"), not as a control, which keeps covariance off the page.
- **The control is a list of presets, one per pozition the tuning is designed for**, each
  carrying its scale: "2nd position · Mixolydian". No independent key, pozition or scale.
- **A frozen per-tuning table lists the pozitions**, hand-picked, because a 7-note diatonic
  makes all seven modes across seven pozitions and the data can't say which one a harp was
  built for.
- **Each preset's scale is computed** where it can be: take the unbent blow and draw notes in
  that pozition as degrees, and look for a named scale with exactly those degrees. Run against
  all 51 tunings on 2026-11-09, it named a scale for 36. The other 15 match none unbent
  (Country's extra reed, Harmonic minor, Easy diatonic, Blues 2 and 3, Chord, Diminished,
  Augmented Spanish, the three chromatics and four Trochilus tunings). 14 of them name theirs
  by hand; Augmented Spanish has no fitting named scale and shows "Unbent notes", which
  activates its unbent notes as degrees. Of the 10 tunings with a page, Country and the two
  chromatics name theirs by hand.
- **The table goes live as it is** (2026-11-11, with the user). Pozitions should only be
  added from here, since `/t/` URLs carry them, but removing one breaks nothing: its `p`
  falls back to the tuning's first preset. The pozitions remain judgements about what each
  harp is built for, not facts in the data.
- **Each tuning and pozition has a line of text**, kept to what the reeds show or what is
  settled among players, and each pozition's home holes are read from the reeds, not
  written. Decided 2026-11-10, with the user.
- **The display toggle stays**: degree and pitch.
- **Expected to be settled by use, not by argument.** The lists only grow, so starting narrow
  is the cheap mistake.

### Phase B: the upright harp face, built 2026-11-10

**When:** the widget stands the face upright below 700px wide on a window taller than wide
(`src/chrome/orientation.ts`), and always on a `/t/` page below 700px, which scrolls.

**The face is laid out as ever and turned, not laid out again.** `StandaloneHarpFace` with
`isUpright` lays the face out in its box with the sides swapped, then turns that box a
quarter clockwise about its centre. Turned that way, the sideways layout becomes the upright
board's: hole 1 at the top, draw notes left of the hole numbers, blow notes right, and the
legend along the top. Nothing in the layout, the sizing reducers or the cells changed.

- **Labels turn back.** `RenderedTone` and the hole numbers counter-rotate when the store's
  `isUpright` is set, and the legend runs in reverse so it still reads from the root.
- **The face sizes itself to the turned box.** Its `frameDimensions` are the measured box
  with the sides swapped, so at 390px wide the cells are about twice the size of the
  sideways face's.
- **Taps land through the turn.** The browser hit-tests the turned cells, checked in
  headless Chromium: a tap toggles the cell under the pointer, and completing a scale
  flashes its name, upright, since the flash sits outside the turned box.
- **The frame clips.** The scale flash waits beside the face until it shows, and the turned
  box's unturned layout is wider than the frame; neither widened the page once the frame
  had `overflow: hidden`. The waiting flash had widened `/s/` sideways before too.
- **The legend's double labels are tight upright**, about 28px for a degree like C♯/D♭ at
  390px wide. They read, but only just; the Restyle stage is the place to revisit them.

### The harp face's resize mechanism, re-checked 2026-11-09

**The 2026-09-23 entry below is incomplete.** The discarded `useWindowDimensions()` in
`harp-guru.tsx` does re-render the tree on a resize, but the cell sizes, `dynamicSizes` and
`staticSizes`, are store fields, recomputed only inside the effect that follows a change of
harp strata. A re-render alone leaves them as they were. On a device that never mattered:
the app is locked to landscape and sizes from the long and short edges, which a rotation
doesn't change. In a browser it did, twice over: a resize kept the mount-time size, and a
window taller than wide was sized as though its height were its width.

Fixed in `harpguru-core` for Phase B's composed component, `StandaloneHarpFace`:
`CallbackOnSourceGlobalProps` recomputes the sizes when the window changes, and on the web
`getWindowDimensions` takes the horizontal edge as the long one. Both are no-ops on a
device. `StandaloneHarpFace` goes further and sizes itself to its own box: its `onLayout`
keeps the measured size in its store's `frameDimensions`, which the size reductions pass to
`getWindowDimensions`, and nothing is drawn until that first measurement. Each store has its
own, so several standalone harp faces, or one beside the app's own, size independently.

### Checked 2026-09-23, against `master` at `bafbd03e`

**The Phase A browser spike is done, and it passes.** The web export was built, served and
opened in a desktop browser. The harp face renders well and cells respond to mouse clicks.
`HarpCell` drives selection through the modern `GestureDetector`, which is the API the
widget depends on, so **Phases B and C stand as written** — this was the last thing that
could have invalidated them.

**Menu scrolling does not work on the web, and the mechanism is the useful part.**
`option-list.tsx` imports `FlatList` **from `react-native-gesture-handler`** rather than
from `react-native`. Everything else in the menus behaves: `menu-access-open` and
`menu-access-close` are `GestureDetector` taps and they work. The menus are outside the
widget's frozen scope, so nothing in Phase B is blocked. **It is a note for Phase C**,
which builds a web UI in this repo: do not reuse `option-list` for a scrolling list, or
import `FlatList` from `react-native` instead. Whether that import alone fixes it is
untested — the spike had no reason to find out.

**The export has grown slightly**: a 2.4 MB JS bundle, 6.2 MB total, and still all 16
`@expo/vector-icons` families making up roughly 4 MB of it. Phase B's bundle trim is
unchanged in both need and size.

**The widget can drive the whole store, and the harp face is less entangled than it looks.**
The tree — `harp-face`, `harp-faces`, `harp-face-fragment`, `harp-row`, `harp-cell`,
`hole-number`, `hole-number-row` — is 49 non-test files, of which **13 touch the store**.
They read 13 of the store's 26 fields, and write exactly one thing: `setBufferedActivityToggles`,
from the cell tap. `tuningId`, `valvingId`, `pozitionId`, `harpKeyId`, `activeQuizDegrees`,
`flushChannel`, `sourceColumnBounds` and `staticSizes` are never read by it at all — they
exist for the menus and the quiz.

**The store is already multi-instance.** `harp-guru.tsx` mounts two `StoreProvider`s side by
side, one per page, each with its own store from `createHarpGuruStore(pageNumber)`. Running
an independent store for a widget is a pattern the app already relies on, not a new thing to
prove.

**The derivation is already a component.** `activeHarpStrata` is the single source of truth,
and `CallbackOnSourceGlobalProps` — which renders `<></>` and does nothing but run two hooks
— fans it out into every derived field. A widget is therefore a `StoreProvider`, a
`CallbackOnSourceGlobalProps`, a harp face, and a control calling `setActiveHarpStrata` with
a new `getHarpStrata(...)`. Everything else recomputes itself, and the quiz and paging
fields sit at their defaults, unread.

**`harp-guru.tsx:19` calls `useWindowDimensions()` and discards the result.** That single
unassigned line is the app's entire responsive mechanism: it re-renders the tree on a resize
or rotation, and seven call sites then read the imperative `getWindowDimensions()` during
that render. It lives in the one component a widget will not use, so a widget that mounts a
harp face directly sizes itself once on mount and never responds again. One line to fix,
invisible until something resizes, and directly in the path of Phase B's iframe-of-unknown-width
requirement. *Incomplete: see "The harp face's resize mechanism, re-checked 2026-11-09"
above.*

**The package exports one thing.** `harpguru-core/src/index.ts` is
`export { HarpGuru } from './components'`. The store's exports are reachable only by deep
import into `src/store` — which works, because `main` points at raw TypeScript, but is not a
public surface. Exposing the harp face is a prerequisite task, exactly as the roadmap says. *Done
2026-11-09; see "`harpguru-core` exposes nothing but the whole app".*

**`harpparts` now carries 51 tunings, not 47.** #180 added the trochilus tunings after this
document was written. Pozitions, scales, pitches and degrees are unmoved. Phase B's
canonical page count follows the tuning count; nothing else does.

### Checked 2026-08-31, against `master` at `f5a52f24`

**The domain packages are not on npm, and publishing them is not trivial.** Names are
unscoped (`harpparts`, not `@jslog/harpparts`), the licence is `UNLICENSED`, and `main`
points at raw TypeScript with no build step. Publishing properly would mean adding builds,
scoping the names, choosing a licence and running a release process — hours of non-AWS work
plus ongoing burden.

_This is why the roadmap has the API treat tunings as opaque documents._ Do not casually
propose publishing these packages; the architecture is arranged so it is unnecessary.

**Toolchain versions.** Expo SDK 54, React Native 0.81.5, React 19.1.0, Reanimated
**4.1.1**, gesture-handler 2.28.0, worklets 0.5.1, zustand 5. `react-native-web@0.21` and
`react-dom@19.1` are already dependencies, and a `"web": "expo start --web"` script already
exists. `app.json` declares `"platforms": ["ios", "android", "web"]`, app version 16.0.0. (By
2026-10-26 it was 18.4.0, as the roadmap says; the version moves, the rest of this holds.)

**The app builds for web.** This was expected to fail and did not.

```
yarn install
cd apps/harpguru-expo-boilerplate && npx expo export --platform web
```

Result: **exit 0**, 1303 modules, bundled in 7.8s, a 2.27 MB JS bundle, **zero warnings or
errors** (checked against `warn|error|fail|unable|not supported|shim|deprecat`).
`HarpCell`, `harpface1`, `PozitionIds` and `overblow` are all present in the emitted
bundle, so it is not tree-shaking the app away.

Reanimated 4.1.1, gesture-handler 2.28 and worklets 0.5.1 each ship complete web
implementations — Reanimated's published tarball contains a CSS animations manager, web
layout animations, `Easing.web.js`, `findHostInstance.web.js` and much more. Earlier
scepticism was reasonable but applied to Reanimated 2 and 3, where web was a degraded
JS-thread fallback.

**What this does not establish: appearance.** Bundling proves no native-only module blocks
the build — the failure mode that would have killed Phases B and C. It says nothing about
layout, or about touch-designed gestures under a mouse. That needs a browser, and it is the
Phase A spike.

**Bundle weight.** The full export is 6.2 MB, of which **4 MB is `@expo/vector-icons`
fonts** — Expo emits every family. Trim for the embed.

**Reanimated API surface in `harpguru-core`** — 26 files, all mainstream: `Animated.View`
(33 uses), `useAnimatedStyle`, `useDerivedValue`, `useSharedValue`, `withTiming`,
`withSpring`, `interpolate`, `interpolateColor`, `Easing`, `runOnJS`, `useAnimatedProps`,
`SharedValue`. Nothing in the exotic tier where web support is thin — no layout animations,
scroll handlers, sensors or frame callbacks.

**Gesture APIs are mixed, favourably.** `components/harp-cell/harp-cell.tsx` — the
interactive cell — uses the modern `GestureDetector`, as do `menu-access-open` and
`menu-access-close`. The legacy `PanGestureHandler` survives only in
`components/zoom-slide-vertical/`, **which the frozen-scope widget does not include.**

### Step 3 facts, checked 2026-10-14 and 2026-10-20

Established while building `harpguru-cloud`'s step 3, the workload account and its guardrails:

- **An Organizations account's name and email can't be changed through CloudFormation**: the
  update fails, and so does its rollback. They are not fixed, though. The management account
  can rename a member account and start an email change through the Account Management API
  (`aws account put-account-name`, `aws account start-primary-email-update`), once that API's
  trusted access is on. Checked 2026-10-20 against the CLI's commands. CloudFormation's own
  resource docs say only the root user can change them, which is out of date.
- **Up to 10 SCPs can be attached directly to a root, OU or account**, per AWS's Organizations
  quotas page on 2026-10-14. Older sources, and older memories, say 5.
- **No CloudFormation resource switches a policy type such as SCPs on.** It is
  `aws organizations enable-policy-type`, run once, or a custom resource.
- **Centralised root access is three settings**: trusted access for IAM, root credentials
  management, and privileged root actions. With it on, new member accounts are created with no
  root credentials. It is off in this Organization (2026-10-14).

### Step 3 deployed, 2026-10-22

- **Step 3 is live.** SCPs are enabled on the root. The `Workloads` OU carries
  `FullAWSAccess` and the three `harpguru-*` SCPs. The `harpguru` workload account is
  `ACTIVE` inside it, and the existing Identity Center login reaches it as
  `AdministratorAccess`. Account creation took under a minute of stack time.
- **The region lock works from inside the account.** `sqs:ListQueues` in `us-west-2` is
  refused with "explicit deny in a service control policy"; `eu-west-2` calls succeed.
- **CDK's `defaultCrossStackReferences: "weak"`, the `cdk init` default since 2.254.0, applies
  within a region too**, not only between regions. A same-region reference is a plain output
  read with `Fn::GetStackOutput`, with no export and no lock on the producer. CDK 2.271.0.
- **`cdk deploy` run without a terminal can't ask for approval of IAM changes.** It makes
  the change set, then gives up. For a new, termination-protected stack, it leaves an empty
  `REVIEW_IN_PROGRESS` stack behind with protection already on, so it can't clean up
  after itself. Run interactively, or read the diff and pass `--require-approval never`.
- **The `project` cost allocation tag was activated on 2026-10-22**, in the management account.
  Cost Explorer already listed the key; the budget has carried it since 2026-10-13, so it may
  have been available since then. Costs before activation were not backfilled.
- **The workload account is CDK-bootstrapped in `eu-west-2` and `us-east-1`** (2026-10-22,
  bootstrap version 32, the same as the management account's). The SCPs did not get in the
  way. `cdk bootstrap` does not apply the app's tags, so they were passed with `--tags`.
- **Resource import, tried on Identity Center resources (2026-10-22).** `cdk import` with
  `--resource-mapping-inline` adopted a console-made permission set and account assignment into
  a new stack, with no prompts. Four things were not as assumed:
  - **An import does change something.** CloudFormation added its `aws:cloudformation:*` tags
    to the permission set. For the assignment it declined, saying tags would force a
    replacement. It still never applies the template's own properties, and drift detection
    ignores those tags.
  - **`cdk diff` on a stack whose resources already exist fails early validation** for an
    `AWS::SSO::Assignment` ("already exists", `NAME_CONFLICT_VALIDATION_VALIDATION_ERROR`), then
    falls back to a template diff. It raised nothing for the permission set, though a create
    would conflict on its name too.
  - **`cdk import` switched termination protection on itself**, and left out only
    `CDKMetadata`, the description and the bootstrap parameter, which the next deploy added.
    `cdk diff` never shows `CDKMetadata`.
  - **Drift detection works on `AWS::SSO::PermissionSet`, `AWS::SSO::Assignment` and
    `AWS::Organizations::Account`.**
- **The management account has had Resource Explorer on since 2026-08-28**: a local index in
  `eu-west-2` and one view, switched on by hand. "AWS account state, checked 2026-09-26" missed
  it. Found on 2026-10-22 while listing everything no stack manages.
- **Every account has a default VPC in each of its 17 regions.** In a member account behind a
  region-lock SCP, the 15 outside the allowed regions can't be read or deleted by anyone in it.

### Step 4a deployed: the Organization trail, 2026-10-30

`harpguru-cloud`'s `HarpguruTrail`, in the management account: one organisation trail,
`harpguru-org-trail`, every region, management events only, into an S3 bucket.

- **Trusted access for `cloudtrail.amazonaws.com` does not create `AWSServiceRoleForCloudTrail`.**
  After `aws organizations enable-aws-service-access` the role was absent; it appeared in the
  same second CloudFormation made the trail. The Organizations guide says otherwise.
- **CDK's `Trail` conditions only one of its two `PutObject` statements.** With
  `isOrganizationTrail`, it conditions the `AWSLogs/<org id>/*` statement on the trail's ARN
  (`aws:SourceArn`), but not `AWSLogs/<account id>/*`, which then trusts CloudTrail acting for
  any trail. The path limits that already, since CloudTrail writes under the trail's own account
  ID, so it is a missing second lock, not an open door; the CloudTrail guide conditions both.
  Added with an escape hatch before the deploy, and CloudTrail accepted it. CDK 2.271.0.
  *Corrected 2026-10-30: this first said any account's trail could write there.*
- **Where the logs land:** every account's files, the management account's included, go to
  `AWSLogs/<org id>/<account id>/CloudTrail/<region>/<yyyy>/<mm>/<dd>/`. The only objects ever
  written under `AWSLogs/<management account id>/` were empty `CloudTrail/` and
  `CloudTrail-Digest/` markers at creation, so that statement is needed, if only then.
- **Timing:** `IsLogging` was true at once. The first delivery came three minutes after the
  trail was made, and the workload account's first file within seven. The trail showed up in the
  member account's `describe-trails` within six minutes, not at once.

### Step 4b deployed: Config in the workload account, 2026-10-30

`harpguru-cloud`'s `HarpguruConfig` (London) and `HarpguruConfigEdge` (`us-east-1`): daily
recording, Config's service-linked role, one bucket in London; and an SCP on `Workloads`.

- **A delivery channel mustn't `DependsOn` its recorder in CloudFormation**, though Config's
  docs say a channel needs a recorder first. The recorder's create isn't done until it has
  started, which needs the channel: the first deploy spent nine minutes on
  `NoAvailableDeliveryChannelException`, then failed "did not stabilize" and rolled back. With
  no dependency, the channel ran first, was refused with
  `NoAvailableConfigurationRecorderException`, and its handler retried 25 seconds later and
  succeeded. AWS's sample template has no dependency either. CDK 2.271.0.
- **The rollback left a retained bucket with a fixed name**, so a retry needs it deleted first,
  and the stack too, being termination protected. A fixed name on a `Retain` bucket costs that.
- **A `us-east-1` delivery channel accepts a London bucket**, and writes to it at once: each
  channel writes `AWSLogs/<account id>/Config/ConfigWritabilityCheckFile`, and that copy was
  last written the second the `us-east-1` channel was made. Strong evidence; no history file
  seen yet (checked 22:12 UTC); seen 2026-11-03, below.
- **An org trail creates `AWSServiceRoleForCloudTrail` in member accounts too**, by the trail's
  deploy (found in the workload account on 2026-10-30).
- **`aws iam simulate-principal-policy` takes SCPs into account**: it reports `explicitDeny` and
  `AllowedByOrganizations: false`, which tests an SCP without attempting the call. An SCP
  exempting `arn:aws:iam::*:role/cdk-hnb659fds-cfn-exec-role-*` by `aws:PrincipalArn` denies the
  SSO admin and allows CDK's deploys.
- **`cdk diff HarpguruGuardrails` included the stack it depends on**, `HarpguruPolicyTypes`
  ("Including dependency stacks"), seen with CDK 2.271.0; why it began, not checked.
  `cdk deploy --exclusively` leaves such stacks out.

### Config's first history files, checked 2026-11-03

Follows the step 4b deploy above; read with the `harpguru` profile.

- **A `us-east-1` recorder delivers history to a London bucket.** The bucket held 31 files under
  `AWSLogs/<account id>/Config/eu-west-2/` and 33 under `.../us-east-1/`, one per resource type,
  all for 2026-10-30. The first came 22:24 UTC that day from London and 01:54 UTC on 2026-10-31
  from `us-east-1`; none since, as expected of daily recording with nothing changing. Both
  recorders and channels report `SUCCESS`.
- **Only `us-east-1` discovers the Route 53 hosted zone**; London's
  `list-discovered-resources --resource-type AWS::Route53::HostedZone` is empty.
- **`includeGlobalResourceTypes: false` doesn't stop every IAM type.** `us-east-1`, with it off,
  recorded `AWS::IAM::SAMLProvider` (Identity Center's, `AWSSSO_…_DO_NOT_DELETE`); London, with it on, recorded
  `AWS::IAM::Role` but no SAML provider. `us-east-1` also alone recorded `AWS::S3::StorageLens`.

### Step 4c deployed: GuardDuty in both accounts, 2026-11-05

`harpguru-cloud`'s four `HarpguruGuardDuty*` stacks: a standalone detector in each account, in
London and `us-east-1`, each with an EventBridge rule emailing its findings through SNS; and a
fifth SCP on `Workloads`, `harpguru-protect-guardduty`. CDK 2.271.0.

- **A detector made by CloudFormation with no `Features` gets these plans on**: S3 data events,
  EKS audit logs, EBS malware protection, RDS login events and Lambda network logs, besides
  CloudTrail, DNS and flow logs. Runtime Monitoring, EKS Runtime Monitoring, AI Protection and
  AI Analyst stay off. The same in both accounts and both regions.
- **GuardDuty makes two service-linked roles**, `AWSServiceRoleForAmazonGuardDuty` and
  `AWSServiceRoleForAmazonGuardDutyMalwareProtection`, with the first detector in an account.
- **An OU may have ten SCPs attached**, `FullAWSAccess` included (the Organizations quotas page,
  checked 2026-11-03); it was once five.
- **CDK's `SnsTopic` event target grants `events.amazonaws.com` `sns:Publish` with no
  condition**, so any rule in any account could publish; an `aws:SourceArn` condition on the
  rule's ARN, added by property override, closes it. **`EmailSubscription` builds its
  construct ID from the address**, which then shows in every diff; a plain `Subscription` avoids it.
- **SNS emails from SNS's no-reply sender land in Yahoo's spam**: the confirmations,
  and a sample finding's email after earlier ones were marked not spam in a third-party mail
  app. Marked not spam in Yahoo's own web client, the next one reached the inbox.
- **`create-sample-findings` reaches EventBridge like a real finding**: one sample's email
  arrived through the rule. Its title carries no "[SAMPLE]"; the mark is in
  `Service.AdditionalInfo`.
- **`simulate-principal-policy` evaluates an SCP's `Resource` list**: `events:DisableRule` was
  denied on `rule/harpguru-guardduty-findings` and allowed on another rule's ARN.

### Phase B step 3 facts: CloudFront's request logs, checked 2026-11-09

Read from AWS's documentation and from the workload account before building
`harpguru-cloud`'s `1-request-logs`, then confirmed by its deploy the same day. Deployed from the
branch; the smoke test passed.

- **Standard logging (v2) is three CloudWatch Logs resources, all made in `us-east-1`**: a
  delivery source naming the distribution and `ACCESS_LOGS`, a delivery destination naming the
  bucket and the format, and a delivery joining them. CloudFront's guide says the `us-east-1`
  rule holds "even if you want to enable cross Region delivery", and gives a bucket in
  `eu-west-1` as its example, so the bucket can stay in London. No CDK L2 exists for it in
  2.271.0; the L1s are `CfnDeliverySource`, `CfnDeliveryDestination` and `CfnDelivery`.
- **The legacy logging needs bucket ACLs**, which every bucket in these accounts has off.
- **One delivery source per distribution.** A second fails with "This ResourceId has already
  been used in another Delivery Source in this account". The workload account had none.
- **The format is fixed when the destination is made**: JSON, plain, w3c or Parquet for S3.
  Changing it means a new destination.
- **CloudFront's default fields omit `c-country` and `cache-behavior-path-pattern`**, and
  include `cs(Cookie)`. Read from
  `aws logs describe-configuration-templates --service cloudfront --region us-east-1`, which
  lists 70 allowed fields and, for S3, the suffix variables `accountid`, `region`,
  `DistributionId`, `distributionid`, `yyyy`, `MM`, `dd` and `HH`.
- **For CloudFront, a prefix on the destination replaces the default
  `AWSLogs/<account id>/CloudFront/`**, rather than going in front of it, so the account ID
  stays out of the keys. With Hive-compatible paths on, a suffix of `{yyyy}/{MM}/{dd}` should
  file by `year=…/month=…/day=…`. It did: `cloudfront/year=2026/month=11/day=09/`.
- **The delivery adds its own statement to the bucket's policy** when it finds none it
  recognises and its caller may `s3:PutBucketPolicy`, which CDK's deploy role may. A
  CloudFormation-managed policy would then drift, and the next deploy would remove the
  statement. `harpguru-cloud` writes the documented statements itself, and the delivery
  recognised them: after the deploy the policy held CDK's three statements and no others.
- **The two guides disagree on cost.** CloudFront's says "There are no additional charges for
  log delivery to Amazon S3". CloudWatch's says vended delivery to S3 is billed as
  `S3-Egress-Bytes`. At a few megabytes a month either is nothing; the bill will settle it.
- **A bucket used from another region needs a physical name that CDK knows at synthesis.**
  Passing the bucket to a `us-east-1` stack failed `cdk synth` with `CannotUseCrossEnvironment`
  until it was given `PhysicalName.GENERATE_IF_NEEDED`. The rule belongs to CDK's `Bucket`, which
  builds its ARN through a check meant for other accounts and also applied to other regions. The
  distribution's ID crossed regions as an ordinary weak reference, because `Distribution` builds
  its ARN from the ID without that check.

### Phase B step 3 deployed: what the request logs look like, 2026-11-09

- **A request's line landed about 100 seconds after it was made.** The file was
  `cloudfront/year=2026/month=11/day=09/<distribution id>.2026-11-09-14.<id>.gz`: named by the
  hour and an ID, gzip-compressed (`application/x-gzip`), SSE-S3, one JSON object per line.
- **Making the delivery wrote an empty `cloudfront/` object**, about a minute and a half before
  the first request, seemingly a test write.
- **Every value is a string**, numbers included (`"sc-bytes": "1982"`); an empty field is
  `"-"`. An Athena table casts them.
- **`cs(Host)` is the distribution's own domain, `d….cloudfront.net`; `x-host-header` is the
  name the viewer asked for, `harpguru.com`.** Counts by site use `x-host-header`.
- **`c-country` and `cache-behavior-path-pattern` were filled in**: `GB` and `*` for a request
  to `/`.
- **Deploy times:** `HarpguruSite` 28 seconds for the bucket and its policy,
  `HarpguruRequestLogsEdge` 11 seconds for the three delivery resources.

### Phase B step 2 deployed: the deploy role, 2026-11-08

`harpguru-cloud` gained a stack, `HarpguruGitHub`, in the workload account in London: GitHub's
OIDC provider and the role `harpguru-pages-deploy`. Deployed from the branch before merging.
CDK 2.271.0.

- **What this repo's deploy workflow needs:** a job in the GitHub environment `harpguru.com`,
  with `permissions: id-token: write`, assuming the role through
  `aws-actions/configure-aws-credentials` in `eu-west-2`. The environment only accepts
  deployments from `master`. Three variables in that environment,
  made 2026-11-09, hold what it needs: `vars.AWS_PAGES_DEPLOY_ROLE_ARN`, the role's ARN, kept
  out of files because it carries the account ID; `vars.AWS_PAGES_BUCKET`, the pages bucket
  (`HarpguruSite`'s `PagesBucketName`); and `vars.AWS_DISTRIBUTION_ID` (`DistributionId`). The
  role can't read stack outputs, so the workflow takes them from there. The role may list, put,
  delete and abort multipart uploads in the pages bucket, and invalidate the distribution; it
  can't read objects, which `aws s3 sync --delete` doesn't need.
- **The trust policy is untested until that workflow first runs.** It accepts only the subject
  `repo:js-jslog/harpguru:environment:harpguru.com`, matched exactly. IAM's policy simulator
  confirmed the permissions, but it can't present a GitHub token. A refusal on the first run,
  "Not authorized to perform sts:AssumeRoleWithWebIdentity", means the token's `sub` differs:
  the job isn't in the environment, or the names don't match.
- **Given no thumbprint, IAM recorded one itself.** The native `AWS::IAM::OIDCProvider` was
  created with an empty list, and `get-open-id-connect-provider` afterwards showed one
  thumbprint. AWS's documentation says it doesn't use it for GitHub, checking the certificate
  against its own trusted root CAs instead.
- **The stack took 43 seconds**: the provider in about a second, the role about 19 and its
  policy about 17. `HarpguruSite` gained only the two outputs the weak references read.
- **A deploy that changes IAM can't be approved from Claude Code's `!` prompt.** CDK asks for
  confirmation, finds no terminal, and stops after making that stack's changeset but before
  running it. Dependency stacks it reached first are already deployed by then. `--require-approval never`, after
  reading the diff, gets past it.

### Phase B step 1 deployed: the widget's paths, 2026-11-07

`harpguru-cloud`'s `HarpguruSite` gained a second bucket, `Pages`, behind `/w/*`, `/t/*`, `/s/*`
and `/e/*`, one viewer-request function on every behaviour, and two headers policies. Deployed
from the branch before merging. CDK 2.271.0.

- **An error page carries the headers of the behaviour that serves it, not of the path asked
  for.** With `/e/` empty, a request for it returned the site's `/404.html` with the default
  behaviour's `X-Frame-Options: DENY` and CSP, not the embed policy, because CloudFront fetches
  the error page through the behaviour matching `/404.html`.
- **The cache key leaves out the query string, as the managed CachingOptimized policy says**:
  `/t/smoke-test?k=D`, requested after `?k=C`, was `Hit from cloudfront`.
- **Adding four behaviours and an origin, and swapping the function, took 70 seconds of stack
  time**, and the distribution reported `Deployed` within minutes. Only the function was
  replaced: CloudFormation made the new one, pointed every behaviour at it, then deleted the
  old one. The `www` redirect worked afterwards; whether it ever lapsed during the swap wasn't
  watched.

### What a web export needs from a content security policy, checked 2026-11-07

Checked for `harpguru-cloud`'s Phase B step 1, which serves the widget's pages behind one,
against a web export of `master` at `8ea86ea3`, the whole app, so a superset of the
widget. A static reading of the output, not a browser test.

- **Styles need `'unsafe-inline'`.** `index.html` carries Expo's inline `<style id="expo-reset">`,
  and react-native-web writes rules into `<style>` elements and style attributes at run time,
  which no hash or nonce can cover.
- **Scripts need no `'unsafe-eval'`.** The bundle has two `eval` calls: Metro's loader for split
  bundles, which a single-bundle export never calls, and a `uuid` fallback reached only when
  `window` and `crypto` are both missing. No `new Function`, workers, `blob:` or WebAssembly.
- **Fonts and images are same-origin**: 19 `.ttf` files under `assets/`, and `data:` SVG images
  handled by the image component. `script-src 'self'`, `font-src 'self'` and
  `img-src 'self' data:` cover them.
- **The export uses two top-level prefixes**, `/_expo/static/js/web/` and `/assets/`, so a
  widget served under one path, as `harpguru-cloud`'s `/w/*` behaviour expects, needs Expo's
  base URL setting.
- **The install and export still work as the 2026-08-31 check says**, with `corepack yarn`
  standing in for a global yarn: both exited 0, and the JS bundle was 2.35 MB.

### Step 8 deployed: harpguru.com, 2026-11-06

`harpguru-cloud`'s `HarpguruSite`: a private S3 bucket behind one CloudFront distribution with
OAC, a response headers policy, a CloudFront Function redirecting `www`, four alias records,
and the files uploaded by two `BucketDeployment`s. CDK 2.271.0, CLI 2.1139.0.

- **CloudFront passes query string values to a function still URL-encoded.** The guide doesn't
  say. `?a=b%26c`, `?q=hello%20world` and `?x=%2F%3F` reached the function encoded, both in
  `test-function` and in real requests, so a redirect that joins them back up needs no
  re-encoding.
- **A response headers policy also applies to a viewer-request function's own response**: the
  `www` 301 carries the HSTS header.
- **Apple's CDN and Google's Digital Asset Links API had the `.well-known` files within
  minutes** of the deploy: `app-site-association.cdn-apple.com/a/v1/harpguru.com` and
  `digitalassetlinks.googleapis.com/v1/statements:list` both returned them.
- **A weak reference crosses regions in the other direction too**: the London stack read the
  `us-east-1` certificate's ARN with `Fn::GetStackOutput`, the producer gaining one output.
- **Creating the distribution took about four minutes**: 240 seconds for the whole stack, the
  upload's invalidation included.
- **An expired SSO access token stops CDK but not the AWS CLI.** The CLI renews it silently
  from the refresh token; CDK reports `no credentials have been configured` and only `-v` shows
  `Token is expired`. `aws sso login --sso-session jslog` fixes it.
- **`describe-function` shows the `DEVELOPMENT` stage by default**; `--stage LIVE` shows what
  CloudFront serves.

### Step 4d deployed: the GuardDuty SCP's subscription gap, 2026-11-06

`harpguru-protect-guardduty` gained `sns:SetSubscriptionAttributes`, so no filter policy can
silently drop the findings emails.

- **SNS authorizes subscription actions against the topic ARN.** A real
  `set-subscription-attributes` call, given the subscription ARN, was refused with an explicit
  SCP deny naming `arn:aws:sns:<region>:<account>:harpguru-guardduty-findings` as the resource.
  A policy that names the topic covers its subscriptions; a `<topic>:*` pattern isn't what matches.
- **`simulate-principal-policy` can't test SNS subscription actions.** `SetSubscriptionAttributes`,
  `Unsubscribe` and `GetSubscriptionAttributes` all come back `implicitDeny`, with no
  Organizations detail, against a subscription ARN or a topic ARN, ours or another, though the
  real `Get` call succeeds under `AdministratorAccess`. That qualifies the step 4c finding
  above: the simulator evaluates an SCP's `Resource` list for some services, not all. For
  these actions only a real call tests the SCP.
- **`--query` with `--output text` runs once per page.** `aws sns list-subscriptions --query
  'Subscriptions[0].SubscriptionArn'` printed the ARN, then `None` from an empty second page,
  and the two-line value failed as `Invalid parameter: Subscription GUID`.
  `list-subscriptions-by-topic --no-paginate` returns the ARN alone.

### Step 7 deployed: the certificate, 2026-11-06

`harpguru-cloud`'s `HarpguruCertificate`: one ACM certificate in the workload account in
`us-east-1`, for `harpguru.com` and `www.harpguru.com`, validated through DNS in the London
zone. CDK 2.271.0.

- **A weak reference crosses regions with no custom resource.** With
  `@aws-cdk/core:defaultCrossStackReferences` set to `"weak"`, the `us-east-1` stack's
  template reads the zone's ID with `Fn::GetStackOutput` naming `eu-west-2`, and CloudFormation
  resolved it on the first deploy. CDK reused the output already made for the mail canary's
  same-region reference, so the producer stack had no diff.
- **Issuance took about two and a half minutes**: the certificate resource went from
  `CREATE_IN_PROGRESS` to `CREATE_COMPLETE` in 2m35s, the stack in 161s of deploy time.
  CloudFormation wrote one `CNAME` per name, `_<hash>.harpguru.com` and
  `_<hash>.www.harpguru.com`; they appear in the zone but in no template.
- **The certificate is valid for 198 days**, from 2026-11-06 to 2027-05-23, with its
  `NotBefore` an hour before it was requested. The key is `RSA-2048`, CDK's default.
- **ACM reports an unused certificate as not renewable**: `InUse` `False` and
  `RenewalEligibility` `INELIGIBLE` until something such as CloudFront uses it.

### AWS account state, checked 2026-09-26

What already exists, so Phase A builds on it rather than repeating it:

- **An Organization exists**, with all features enabled. It has one member, the management
  account, and no OUs. **SCPs are not yet enabled on the root.** `describe-organization`
  lists `SERVICE_CONTROL_POLICY` as available, but the root's own `PolicyTypes` is empty,
  and the root is the authoritative place to check.
- **IAM Identity Center is an organization instance in `eu-west-2`.** The account has no IAM
  users. Console and CLI access both go through the access portal. The IAM three-field
  sign-in page cannot work for an Identity Center username, which cost time to discover.

  **It cost time again on 2026-10-13, for a different reason.** The portal's username field
  takes the Identity Center **username** (`jslog`), not the email address the user is
  registered with. The full address is rejected as bad credentials, which looks exactly like
  the three-field problem above. The device URL that `aws sso login --use-device-code` prints
  leads to the right sign-in page by itself; entering `jslog` there is the whole fix.
- **Cost guardrails set up in the console already exist in the management account:** a
  `My Zero-Spend Budget` ($1, alert on any actual spend over $0.01) and the default Cost
  Anomaly Detection monitor with a daily email subscription. Phase A does not add a second
  anomaly monitor.
- **The management account is already CDK-bootstrapped in `eu-west-2`** (from 2026-08-28,
  presumably the container's `verify-toolchain.sh --live`). It is not bootstrapped in
  `us-east-1`, and no workload account exists yet to bootstrap.
- No CloudTrail trail, no Config recorder, no GuardDuty detector, no hosted zones. The only
  trusted service is `sso.amazonaws.com`.

### harpguru.com, checked 2026-10-27, and the nameserver switch

**DNSSEC is off.** `.com` holds no `DS` record for harpguru.com, and Heart serves no `DNSKEY`.
This is the check that matters most before a nameserver move: with DNSSEC on, moving to an
unsigned Route 53 zone would stop the whole domain resolving, and the way back carries the
same two-day delegation TTL.

**No mail authentication to carry across.** Heart serves no `TXT` at the apex, so no SPF, and
`TXT` queries for `_dmarc` and `default._domainkey` come back empty (the wildcard only answers
`A`).

**After the switch, Heart's mail server address is ours to keep right.** Heart kept
`mail.harpguru.com A 79.170.44.72` current in its own zone; once Route 53 serves the domain it
is a fixed value in `HarpguruDns`, and a move on Heart's side would break forwarding without
any signal. `harpguru-cloud`'s step 6a guards it with a weekly SES canary, deployed
2026-10-27: every Wednesday at 09:00 London time, one message straight to the forwarding
address and one to the contact mailbox. The first pair, on 2026-10-28, both arrived, which also showed
that EventBridge Scheduler can call SES v2's `sendEmail` as a universal target, with an IAM
policy granting `ses:SendEmail`, not the `sesv2:` action CDK's universal target assumes by
default. The SES domain identity's DKIM showed `SUCCESS` within the deploy's two and a half
minutes, once the public DNS answered from Route 53.

**In Heart's panel, checked the same day by the user.** The registration runs to September
2027, and the panel shows no DNSSEC setting. The mail forwarding page says nothing about
needing Heart's nameservers. The nameservers page warns: "Changing your domain's nameservers to
offsite nameservers will prevent features such as web forwarding and web hosting from
working." Mail forwarding isn't named, but "such as" isn't a complete list, so only the test
after the switch settles it. A baseline message to the contact mailbox, sent from another address before
the switch, arrived.

**The switch, made 2026-10-27 at about 21:00 UTC, propagated in minutes, not days.** Within
minutes Google's and Cloudflare's public DNS listed the Route 53 nameservers. Heart's
nameservers, asked directly, still answered for the domain with authority and the same `MX`,
so during propagation a mail test passes by either path and proves nothing about the new zone.
Microsoft's resolvers can't be queried from outside. A message from a Gmail address, sent
after Google showed the new nameservers, arrived through Heart's forwarding: **Heart keeps
forwarding mail with the nameservers moved off-site.**

### harpguru.com, re-checked 2026-10-26, and the hosted zone

**Unchanged since 2026-09-25**, checked just before the hosted zone was built: Heart's
nameservers, apex and `www` on `79.170.40.4`, `MX 10 mail.harpguru.com` with a one-hour TTL,
`mail` on `79.170.44.72`, no `TXT` or `CAA` at the apex. The zone carries the two mail records and leaves
`ftp` behind. **Heart also serves a wildcard**, `*.harpguru.com A 79.170.40.4`, so any name,
`webmail`, `imap` and `_dmarc` included, resolves to the parked page; probing subdomains by
name proves nothing there. And `_domainconnect TXT domainconnect.heartinternet.uk`, Heart's
Domain Connect hook. Both are left behind deliberately.

**The zone, deployed 2026-10-26 in the workload account, before any nameserver switch.**
Route 53 wrote its own `NS` and `SOA` records alongside the two from the template, so it holds
four record sets. Asked directly with `aws route53 test-dns-answer`, it answers the `MX`
correctly while the public answer is still Heart's. A `.com` server
(`a.gtld-servers.net`) hands out harpguru.com's delegation with a TTL of 172800 seconds, so a
resolver may keep asking Heart for up to two days after the switch.

**Pinning a stack to the workload account stops a deploy with the wrong credentials.** Once
`HarpguruDns` took its account ID from `deploy.local.json`, `cdk diff HarpguruDns` signed in to
the management account printed no diff. It reported `Could not assume role in target account`,
naming the workload account's `cdk-hnb659fds-lookup-role` and `cdk-hnb659fds-deploy-role`,
because the bootstrap trusts no other account. Before the pin, the same command would have
targeted the management account without complaint.

### harpguru.com, re-checked 2026-09-25

Unchanged in substance: nameservers still `ns.heartinternet.uk` / `ns2.heartinternet.uk`,
apex and `www` both `A 79.170.40.4`, and HTTPS still fails to connect. Registration runs to
**2027-09-09**. No `AAAA`, `TXT`, `CAA` or `_dmarc` records.

**The zone has a mail record the earlier check did not mention**: `MX 10 mail.harpguru.com`,
which resolves to `79.170.44.72`, Heart's shared mail hosting. There is also an
`ftp.harpguru.com` at `79.170.44.11`. Delegating to Route 53 serves only what the new zone
holds, so **whether any harpguru.com mailbox is in use has to be answered before the
nameservers move**. If one is, its `MX` goes into the hosted zone first. If none is, the
records are left behind deliberately. The "nothing live depends on it" line below held for
the web and was never checked for mail.

*Since 2026-12-23 the mailbox only forwards; it no longer sends: see "harpguru.com mail
forwards only".* **Answered 2026-09-26: mail is live.** Customers are told to write to the domain's public contact mailbox,
and Heart forwards it to a personal mailbox. So the Route 53 zone must hold
`MX 10 mail.harpguru.com` and `mail.harpguru.com A 79.170.44.72` **before** the nameservers
move. Send a test message to the contact mailbox before and after the switch, and confirm that Heart's
forwarding does not depend on Heart serving the zone.

No `CAA` record means any CA may issue, so ACM needs nothing extra. If a `CAA` record is ever
added, it must allow `amazon.com`.

### harpguru.com, checked 2026-08-31

Registered through Heart Internet; nameservers `ns.heartinternet.uk` / `ns2.heartinternet.uk`;
`A` record `79.170.40.4`, a parked shared-hosting address. **No HTTPS** — the TLS handshake
fails outright. Nothing live depends on it, so repointing the nameservers at a Route 53
hosted zone is risk-free. Delegate rather than transfer; registration can stay put.

## How to re-verify

```bash
git clone --depth 1 https://github.com/js-jslog/harpguru.git && cd harpguru
yarn install
cd apps/harpguru-expo-boilerplate
CI=1 npx expo export --platform web --output-dir /tmp/webexport
```

Expect exit 0 and no warnings. To check the domain without `dig`:

```bash
curl -s -H 'accept: application/dns-json' \
  "https://cloudflare-dns.com/dns-query?name=harpguru.com&type=NS" | jq -r '.Answer[].data'
```
