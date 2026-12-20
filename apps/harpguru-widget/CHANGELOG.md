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

## [Unreleased](https://github.com/js-jslog/harpguru/compare/v19.2.0...HEAD) - yyyy-mm-dd

## [v2.1.0](https://github.com/js-jslog/harpguru/releases/tag/v19.2.0) - 2026-12-19

### Changed

- MINOR: harpguru-core's restyled harp face, on every page: bends are circles,
  overblows and overdraws thin cells, the home rows lighter, the hole numbers
  quieter, and the legend's degrees pills

## [v2.0.0](https://github.com/js-jslog/harpguru/releases/tag/v19.0.0) - 2026-12-09

### Changed

- MAJOR: Expo SDK upgraded from 57 to 58
- MAJOR: React upgraded from 19.2 to 19.3
- MAJOR: React Native upgraded from 0.86 to 0.88
- MAJOR: react-native-gesture-handler upgraded from 2.32 to 3.3
- MINOR: react-native-reanimated upgraded to 4.7.1 and react-native-worklets to
  0.13.0, both pinned exactly to Expo 58's own pins
- MINOR: Jest upgraded from 29 to 30, with `jest-expo` 58

### Added

- MINOR: `expo.install.exclude` holds TypeScript at 5.9, as the app's does, so
  `npx expo install --check` and `--fix` leave it alone

## [v1.1.0](https://github.com/js-jslog/harpguru/releases/tag/v18.6.0) - 2026-11-29

### Added

- MINOR: a link to harpguru.com's privacy notice, `/privacy`, on every page:
  beside the "Deliberately simple" note on `/t/` and `/s/`, and beside the
  attribution in an embed, opening in a new tab there. The pages' views are
  logged, and the ICO expects people to be pointed to the notice

## [v1.0.0](https://github.com/js-jslog/harpguru/releases/tag/v18.5.0) - 2026-11-11

### Added

- MINOR: the public harp face, harpguru.com's three page types: `/s/` setup
  links and `/e/` embeds, with tappable cells and the scale flash, and a
  `/t/<tuning>` field guide for each of 10 of the most played tunings: what
  the tuning is, a preset for each pozition it is built for and what that
  pozition is for, its home holes read from the reeds, the display toggle and
  a key to reading the harp face, and a drawer linking the other tuning
  pages. Two columns on a wide screen, one scrolling column on a narrow one.
  On a phone held upright the harp face stands upright on every page, with
  its own key on `/t/`. The promotional pages say they are deliberately
  simple
- MINOR: the web export laid out as the pages bucket's object keys

## Github release list

- [unreleased](https://github.com/js-jslog/harpguru/compare/v19.2.0...HEAD)
- [v2.1.0](https://github.com/js-jslog/harpguru/releases/tag/v19.2.0)
- [v2.0.0](https://github.com/js-jslog/harpguru/releases/tag/v19.0.0)
- [v1.1.0](https://github.com/js-jslog/harpguru/releases/tag/v18.6.0)
- [v1.0.0](https://github.com/js-jslog/harpguru/releases/tag/v18.5.0)
