# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to ~~[Semantic Versioning](https://semver.org/spec/v2.0.0.html).~~
[Compatible Versioning](https://gitlab.com/staltz/comver).

### Format

- Added: for new features.
- Changed: for changes in existing functionality.
- Deprecated: for once-stable features removed in upcoming releases.
- Removed: for deprecated features removed in this release.
- Fixed: for any bug fixes.
- Security: to invite users to upgrade in case of vulnerabilities.

## [Unreleased](https://github.com/js-jslog/harpguru/compare/v19.3.0...master) - yyyy-mm-dd

## [v14.3.0](https://github.com/js-jslog/harpguru/releases/tag/v19.3.0) - 2026-12-21

### Added

- MINOR: `HarpGuru` takes an optional `requestReview`, the store's own review
  prompt, and the `HarpGuruProps` type for it. Without it nothing ever asks.
  With it, one good moment in 50 asks: a menu or the drawer closing back to
  the bare harp face (not in quiz mode, since that restarts the quiz), or a
  setup link opened into a harp face. It asks after a one-second pause,
  before the user settles into playing, and never over an open menu or link
  picker. Nothing is stored, and a failure is ignored

## [v14.2.0](https://github.com/js-jslog/harpguru/releases/tag/v19.2.0) - 2026-12-19

### Added

- MINOR: a drawer, the fourth of five tabs, with a gold icon of three dots. It
  opens as a full-screen menu like the others, titled Display, with three pairs
  of choices (Notes as: Degrees or Pitches; Octaves: Split or Joined; Mode:
  Explore or Quiz) and a Share this setup button that opens the share sheet.
  Each choice is a white button; the chosen one has a dark outline and its
  word in bold on the half-height pink highlight. Choosing leaves the drawer
  open, so the face can be seen changing behind it

### Changed

- MINOR: the harp face is restyled. Bends, valved or not, are circles 0.84
  of a cell across; overblows and overdraws are cells at half height. Both
  keep a full cell's touch area. Note cells have rounder corners and
  semi-bold notes, and a chosen cell's outline is softer. The blow and draw
  rows' container is lighter, with rounder corners, and the hole numbers on
  it smaller and greyer. The legend's degrees are pills
- MINOR: five tabs, each 0.18 of the screen's height, where there were seven
  at 0.14: the three gold toggles are now the drawer's choices
- MINOR: every menu is restyled, with the same layout. Its ground stays
  see-through, but its text and buttons are drawn solid. A chosen item in a
  list is bold on the half-height pink highlight, at the same size as the
  others, and a key and pozition menu row's highlight runs from under its
  first value to under its second, beneath column headings that stay in view
  as the list scrolls. Headings are small, spaced capitals with a thin rule.
  The arrows and the close cross are dark round buttons with gold glyphs.
  Everything that can be pressed is at least 44 points on a phone 640 points
  long, and shrinks while pressed
- MINOR: every size in the menus is a step of the static size scale, or two
  steps added
- MINOR: a closed menu no longer redraws its lists when the harp face changes;
  they catch up as it opens. A menu's tab shares the menu's animated values
  rather than deriving its own

### Removed

- MINOR: Share from the scales menu, which now has two lists: scales and quiz
  questions. Share is in the drawer
- MINOR: the labels either side of the key and pozition menu's columns, which
  the column headings replace

### Fixed

- MINOR: the hole numbers sit midway between the blow and draw cells on
  Android, where the font's padding had dropped them onto the draw cells

## [v14.1.0](https://github.com/js-jslog/harpguru/releases/tag/v19.1.0) - 2026-12-17

### Changed

- MINOR: touch feedback is one small shrink everywhere. A menu tab or a menu's
  close cross shrinks to 0.9 of its size while touched, where it ballooned to
  several times it; a harp cell drops to 0.9 and grows back, where it dropped to
  half. All three start on the UI thread at the touch, without waiting for a
  re-render
- MINOR: a tap counts however long it is held, where one held over half a
  second was ignored. Sliding the finger off still cancels it
- MINOR: opening or closing a menu no longer redraws the harp face, the legend
  or the zoom slider first

### Fixed

- MINOR: the zoom slider snaps to the hole the harp face snaps to when let go,
  and moves when the zoom is changed elsewhere, such as by a new tuning. Neither
  had happened since v11.0.0
- MINOR: a quiz question keeps its spelling, sharp or flat, while it fades out

## [v14.0.0](https://github.com/js-jslog/harpguru/releases/tag/v19.0.0) - 2026-12-09

### Changed

- MAJOR: React Native upgraded from 0.86 to 0.88, and React from 19.2 to 19.3
- MAJOR: react-native-gesture-handler upgraded from 2.32 to 3.3. A
  `GestureDetector` must now sit inside a `GestureHandlerRootView`, which
  `HarpGuru` and `StandaloneHarpFace` both provide at their root
- MINOR: the option lists use gesture handler's `LegacyFlatList`: in 3.x the
  name `FlatList` is a new implementation, left for a change of its own
- MINOR: react-native-reanimated upgraded to 4.7.1 and react-native-worklets to
  0.13.0, both pinned exactly to Expo 58's own pins
- MINOR: `@react-native/babel-preset` and `@react-native/jest-preset` pinned to
  0.88.2

### Added

- MINOR: `react-test-renderer` 19.3.0 as a devDependency, which `jest-expo` 57
  used to bring in and 58 doesn't
- MINOR: `renderInGestureRoot`, a test helper that renders inside a
  `GestureHandlerRootView` as the app does

### Fixed

- MINOR: an initial URL of `undefined`, which React Native 0.88's types allow,
  is ignored as `null` is, rather than read as a setup link

## [v13.3.0](https://github.com/js-jslog/harpguru/releases/tag/v18.6.0) - 2026-11-29

### Added

- MINOR: sharing a harp face, from a Share page in the scales menu, after
  the scales and the quiz questions: the setup on
  the harp face as a harpguru.com `/s/` link, written with `writeSetupUrl`,
  and its QR code, drawn on the device, with the system share sheet for the
  link. No network, no account. The menu is a stopgap home for it. The QR
  code sits beside the setup in full, to check before showing it
- MINOR: opening a setup link. Every link the app is handed is read with
  `readSetupUrl`; anything it refuses, `/s/web` included, changes nothing. A
  link it accepts asks where the setup goes: each harp face, listed from the
  app's stores so any number can be offered, or the browser, which is handed
  the link's own query unchanged at `/s/web`. A harp face that takes a setup
  shows it in Explore, and is brought into view. The setup is shown in full
  beside the choices: its name, harp key, position, song key and tuning, and
  the twelve degrees drawn as the legend draws them, the lit ones filled
- MINOR: the link dialogs are drawn for the app's many older users: text of
  21 px and more, buttons at least 56 px tall, pink with a dark border and
  dark text, since white on the app's pink is 1.4:1. They are sized for a
  landscape phone and scale with the screen, shrinking to fit a smaller one
- MINOR: both link dialogs end with "Links open harpguru.com · Privacy
  notice", which opens the site's privacy notice. `privacyNoticeUrl` is
  exported from `harpguru-core/standalone` for the pages to link to as well
- MINOR: `StoreProvider` takes an optional `store` made by its parent, so the
  app can reach each harp face's store from outside it
- MINOR: `toqr` as a dependency, to encode the QR code

## [v13.2.0](https://github.com/js-jslog/harpguru/releases/tag/v18.5.0) - 2026-11-11

### Added

- MINOR: `StandaloneHarpFace`, one harp face outside the app, with its own store,
  started from a harpstrata `Setup` and following later changes to it. Cell
  taps and the scale flash can be switched off together. It sizes itself to
  the box it is given rather than the window, keeping that size in its own
  store, so a page can surround it
- MINOR: a second entry, `harpguru-core/standalone`, carrying the standalone
  harp face and `getColors` without the app
- MINOR: `StandaloneHarpFace` can stand upright, for a frame taller than wide:
  a quarter turn clockwise, a row per hole from hole 1 at the top, draw notes
  left of the hole numbers and blow notes right, the legend along the top
  reading from the root, and every label turned back to read upright. It
  sizes itself to the turned box, and keeps the scale flash inside its frame

### Changed

- MINOR: the activity legend's degrees are bordered like the cells, with gaps
  between them, so an unselected degree is a defined shape rather than a label
  on white. Each clips its own colour's slide, so the legend works anywhere,
  not only against the screen's edge. In a frame taller than the legend
  needs, its degrees are no taller than wide, and centred

### Fixed

- PATCH: on the web, the harp face resizes with the window, and a window taller
  than it is wide sizes it to the width rather than the height

## [v13.1.0](https://github.com/js-jslog/harpguru/releases/tag/v18.4.0) - 2026-09-23

### Added

- MINOR: JDR Trochilus section in the tuning menu

## [v13.0.0](https://github.com/js-jslog/harpguru/releases/tag/v17.0.0) - 2026-09-01

### Changed

- MAJOR: React Native peer upgraded from 0.81 to 0.86
- MAJOR: `StyleSheet.absoluteFillObject` replaced with `StyleSheet.absoluteFill`,
  which is the plain style object in React Native 0.86
- MINOR: react-native-reanimated upgraded to 4.5.1 and react-native-worklets to
  0.10.1, both pinned exactly to match the Expo Go SDK 57 native binary
- MINOR: react-native-gesture-handler upgraded from 2.28 to 2.32
- MINOR: `@react-native/babel-preset` pinned to 0.86.2, replacing the unbounded
  `>=0.81.0` range

### Added

- MINOR: `@react-native/jest-preset` dependency, which React Native 0.86 split
  out of the `react-native` package

## [v12.0.0](https://github.com/js-jslog/harpguru/releases/tag/v16.0.0) - 2026-02-07

### Changed

- MAJOR: Replaced reactn with Zustand v5 for state management
- MAJOR: Upgraded react-native-reanimated from v3 to v4
- MAJOR: Migrated gesture handlers from useAnimatedGestureHandler to Gesture API
- MINOR: Replaced metro-react-native-babel-preset with @react-native/babel-preset

## [v11.1.0](https://github.com/js-jslog/harpguru/releases/tag/v15.1.0) - 2024-08-19

### Fixed

MINOR: Device can now switch to other apps without crashing HarpGuru

## [v11.0.0](https://github.com/js-jslog/harpguru/releases/tag/v15.0.0) - 2024-08-16

### Changed

MAJOR: Upgrade react-native-reanimated from 2 to 3
MINOR: Upgrade react-native-gesture-handler from 2.8 to 2.16

## [v10.0.0](https://github.com/js-jslog/harpguru/releases/tag/v13.0.0) - 2023-01-05

### Changed

MAJOR: Upgrade react-native-reanimated & react-native-gesture-handler to version 2
MAJOR: Upgrade react by 2 major versions to 18 & react native by 7 minor versions to 70

## [v9.1.0](https://github.com/js-jslog/harpguru/releases/tag/v12.1.0) - 2021-12-13

### Fixed

MINOR: Remove zoom slider gesture blocking by harpface component in iOS

## [v9.0.0](https://github.com/js-jslog/harpguru/releases/tag/v11.0.0) - 2021-12-10

### Added

- MINOR: A menu to select a zoom level
- MINOR: A slider to navigate the length of the harp while in zoom mode
- MINOR: Representations of chromatic harmonicas
- MINOR: Dedicated chromatics section
- MINOR: Dedicated lucky13 section

### Changed

- MAJOR: Reduced page count from 3 to 2 and made 2nd page the same position as the 1st

## [v8.1.0](https://github.com/js-jslog/harpguru/releases/tag/v10.0.0) - 2021-10-14

### Added

- MINOR: Ability to zoom to set number of holes
- MINOR: Pentaharp tuning added

### Changed

- MINOR: Make sizing adaptive to dimensions of harp being presented
- MINOR: Make layout adaptive to dimensions of harp being presented
- MINOR: Optimisation of rendering for improved UI speed

## [v8.0.0](https://github.com/js-jslog/harpguru/releases/tag/v9.0.0) - 2021-07-11

### Changed

- MINOR: Make sizing logic relative to size of harp being presented

### Added

- MINOR: Add valving menu alongside the tuning menu
- MINOR: Add tuning groups to tuning menu

### Changed

- MAJOR: Move quiz question setting to scales menu
- MAJOR: Collapse scales and chords menus together

### Removed

- MAJOR: Remove the halfvalved tuning options in favour of separate menu

## [v7.3.0](https://github.com/js-jslog/harpguru/releases/tag/v8.6.0) - 2021-03-25

### Fixed

- MINOR: Remove unnecessary OS font scaling on large menu text

## [v7.2.0](https://github.com/js-jslog/harpguru/releases/tag/v8.4.0) - 2021-02-19

### Added

- MINOR: Menu for limiting the range of quiz questions (effective for degrees only)

### Fixed

- MINOR: Add missing quiz questions
- MINOR: Fix positioning of option list on devices with notches
- MINOR: Prevent notification messages spilling over in to next page
- MINOR: Avoid overscaling quiz question text to preserve resolution

## [v7.1.0](https://github.com/js-jslog/harpguru/releases/tag/v8.3.0) - 2021-02-11

### Fixed

- MINOR: Ensure that menu's are swept aside so they don't invisibly block touches to the app below
- MINOR: Ensure that option list stacks are moved aside to prevent blocking touches to other lists in same stack
- MINOR: Improve menu close button container size to prevent blocking touches to other parts of the menus
- MINOR: Alter styling of hole number row to make visible in iOS

## [v7.0.0](https://github.com/js-jslog/harpguru/releases/tag/v8.0.0) - 2021-01-29

### Changed

- MAJOR: Upgrade react peer dependency requirement from 16.11 to 16.13
- MAJOR: Upgrade react-native peer dependency requirement from 0.62 to 0.63

## [v6.0.0](https://github.com/js-jslog/harpguru/releases/tag/v7.0.0) - 2021-01-28

### Added

- MINOR: A menu for scales and chords
- MINOR: Simplified dynamic sizing implemented

### Changed

- MAJOR: The covariant menu layout and workflow
- MINOR: The tuning menu layout
- MINOR: Scale notification flash no longer active when in the scales menu

### Removed

- MAJOR: Pan gesture handlers for opening and closing menus
- MAJOR: Long press handler to change root pitch location

## [v5.0.0](https://github.com/js-jslog/harpguru/releases/tag/v6.0.0) - 2021-01-10

### Added

- MAJOR: Quick access option buttons for display and experience mode
- MINOR: Ability choose whether the harpface is fragmented at the octaves or not

### Changed

- MINOR: Flush toggles differently in Quiz mode to Explore mode to improve experience
- MINOR: Only setup the first page with buffered toggles to flush on app initialisation

### Removed

- MAJOR: Display and experience mode options from the layout menu
- MAJOR: App reorientation to landscape during load (environment must now set it for HarpGuru)

## [v4.1.0](https://github.com/js-jslog/harpguru/releases/tag/v5.1.0) - 2020-12-04

### Changed

- MINOR: Differentiate next-page-button from other menu's by background colour

## [v4.0.0](https://github.com/js-jslog/harpguru/releases/tag/v5.0.0) - 2020-12-04

### Added

- MINOR: Include type definition exports so that consumers benefit from polyfills and reactn global state definition
- MAJOR: Add multiple screens of harp-guru
- MAJOR: Add active scale flash notification

### Changed

- MINOR: Improved presentatability of option enums
- MINOR: Ensure package dependencies are explicitly required
- MINOR: Remove unimported devDependencies (hoisted to workspace development context)
- MINOR: Move dev config to monorepo root and create lint-stage friendly run scripts
- MINOR: Determine cell activity from active ids list rather than remove activity matrix
- MINOR: Adapt to modifications in object returned from the harpstrata package
- MINOR: Import from new harpparts and harpcovariance packages where they have removed functionality from elsewhere
- MINOR: Implementation of matrix types using generic HarpFaceMatrix rather than dedicated types like DegreeMatrix

### Removed

- MINOR: Unused local covariance package (moved to harpcovariance; still unused, but more at home)
- MINOR: Some harpstrata related functionality which has been correctly moved to that package

### Fixed

- MINOR: Update quiz question every time Ask state is entered
- MINOR: Correct harpstrata dependency major version (far ahead of publishing - hence minor)
- MINOR: Add missing peer dependency, implicitly already included in workspace (far ahead of publishing - hence minor)

## [v3.0.0](https://github.com/js-jslog/harpguru/releases/tag/v4.0.0) - 2020-10-31

### Added

- MAJOR: Buffer for harp cell activity updates
- MINOR: Add animations to harp-cell toggleing
- MINOR: Add animations to menu interactions

### Changed

- MAJOR: Quiz mode modified to allow time to answer on all octaves
- MINOR: Some global state and reducers removed in favour of modularised logic
- MINOR: Memoisation added to HarpCell
- MINOR: Default harp setup to popular configuration (major pent in 2nd position)

### Removed

- MAJOR: Option swipe selection

## [v2.1.0](https://github.com/js-jslog/harpguru/releases/tag/v3.2.0) - 2020-10-19

### Changed

- MINOR: Menu swipe handler no longer blocks with expensive update on BEGIN state

## [v2.0.0](https://github.com/js-jslog/harpguru/releases/tag/v2.0.0) - 2020-10-10

### Added

- MINOR: Added multiple selectable options above and below selected one

### Changed

- MAJOR: Replaced the whole menu close tap, with a dedicated close button
- MAJOR: Long press root pitch change now considers which covariant is locked when setting next HarpStrata
- MINOR: Moved the covariant lock icons and improved their tap handler catchment area

### Fixed

- MINOR: Correct failing test from unchecked introduction of new apparatus

## [v1.0.0](https://github.com/js-jslog/harpguru/releases/tag/v1.0.0) - 2020-09-06

### Added

- INITIAL-DEVELOPMENT: Add covariant locking system to give user control of which covariants are varying together
- INITIAL-DEVELOPMENT: Add activity legend to help map degrees and pitches from a single view
- INITIAL-DEVELOPMENT: Add animation to options as they update

### Changed

- INITIAL-DEVELOPMENT: Move menus to both be on right hand side
- INITIAL-DEVELOPMENT: Improve 'inactive' colours for visual impact
- INITIAL-DEVELOPMENT: Improve naming used in menus
- INITIAL-DEVELOPMENT: Replace menu labels with icons
- INITIAL-DEVELOPMENT: Improve presentation of quiz question with superscript modifier

## [v0.1.0](https://github.com/js-jslog/harpguru/releases/tag/v0.1.0) - 2020-09-06

AT THIS POINT THE TAGS ARE NOW MADE IN THE `harpguru` PROJECT AND MAY NO LONGER MATCH THE VERSION OF THIS CONTRIBUTING PACKAGE

## [harpguru-core.v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/harpguru-core.v0.1.0) - 2020-08-28

### Changed

- INITIAL-DEVELOPMENT: Remove HarpGuru app from expo boilerplate
- INITIAL-DEVELOPMENT: Modify dependencies and other project assumptions for use in a yarn workspaces context

## [v0.2.0](https://github.com/js-jslog/harpnative/releases/tag/v0.2.0) - 2020-08-21

### Added

- INITIAL-DEVELOPMENT: Introduce ReactN to enable the use of some global state
- INITIAL-DEVELOPMENT: Add a quiz mode
- INITIAL-DEVELOPMENT: Add context dependant sizing
- INITIAL-DEVELOPMENT: Add memoisation of HarpFace
- INITIAL-DEVELOPMENT: Add privacy policy and terms & conditions files

### Changed

- INITIAL-DEVELOPMENT: Enhance menu UX
- INITIAL-DEVELOPMENT: Present both sharp and flat version of Pitch
- INITIAL-DEVELOPMENT: Pivoted to an npm package

## [v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/v0.1.0) - 2020-07-14

### Added

- INITIAL-DEVELOPMENT: Created minimum demonstratable product. Many v1.0.0 required features absent.

## Github release list

- [unreleased](https://github.com/js-jslog/harpguru/compare/v19.3.0...HEAD)
- [v14.3.0](https://github.com/js-jslog/harpguru/releases/tag/v19.3.0)
- [v14.2.0](https://github.com/js-jslog/harpguru/releases/tag/v19.2.0)
- [v14.1.0](https://github.com/js-jslog/harpguru/releases/tag/v19.1.0)
- [v14.0.0](https://github.com/js-jslog/harpguru/releases/tag/v19.0.0)
- [v13.3.0](https://github.com/js-jslog/harpguru/releases/tag/v18.6.0)
- [v13.2.0](https://github.com/js-jslog/harpguru/releases/tag/v18.5.0)
- [v13.1.0](https://github.com/js-jslog/harpguru/releases/tag/v18.4.0)
- [v13.0.0](https://github.com/js-jslog/harpguru/releases/tag/v17.0.0)
- [v12.0.0](https://github.com/js-jslog/harpguru/releases/tag/v16.0.0)
- [v11.1.0](https://github.com/js-jslog/harpguru/releases/tag/v15.1.0)
- [v11.0.0](https://github.com/js-jslog/harpguru/releases/tag/v15.0.0)
- [v10.0.0](https://github.com/js-jslog/harpguru/releases/tag/v13.0.0)
- [v9.1.0](https://github.com/js-jslog/harpguru/releases/tag/v12.1.0)
- [v9.0.0](https://github.com/js-jslog/harpguru/releases/tag/v11.0.0)
- [v8.1.0](https://github.com/js-jslog/harpguru/releases/tag/v10.0.0)
- [v8.0.0](https://github.com/js-jslog/harpguru/releases/tag/v9.0.0)
- [v7.3.0](https://github.com/js-jslog/harpguru/releases/tag/v8.6.0)
- [v7.2.0](https://github.com/js-jslog/harpguru/releases/tag/v8.4.0)
- [v7.1.0](https://github.com/js-jslog/harpguru/releases/tag/v8.3.0)
- [v7.0.0](https://github.com/js-jslog/harpguru/releases/tag/v8.0.0)
- [v6.0.0](https://github.com/js-jslog/harpguru/releases/tag/v7.0.0)
- [v5.0.0](https://github.com/js-jslog/harpguru/releases/tag/v6.0.0)
- [v4.1.0](https://github.com/js-jslog/harpguru/releases/tag/v5.1.0)
- [v4.0.0](https://github.com/js-jslog/harpguru/releases/tag/v5.0.0)
- [v3.0.0](https://github.com/js-jslog/harpguru/releases/tag/v4.0.0)
- [v2.1.0](https://github.com/js-jslog/harpguru/releases/tag/v3.2.0)
- [v2.0.0](https://github.com/js-jslog/harpguru/releases/tag/v2.0.0)
- [v1.0.0](https://github.com/js-jslog/harpguru/releases/tag/v1.0.0)
- [v0.1.0](https://github.com/js-jslog/harpguru/releases/tag/v0.1.0)
- [harpguru-core.v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/harpguru-core.v0.1.0)
- [v0.2.0](https://github.com/js-jslog/harpnative/releases/tag/v0.2.0)
- [v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/v0.1.0)
