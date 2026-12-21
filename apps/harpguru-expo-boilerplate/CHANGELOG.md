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

## [v12.2.0](https://github.com/js-jslog/harpguru/releases/tag/v19.3.0) - 2026-12-21

### Added

- MINOR: an occasional request for a store review, from the store's own prompt
  (`expo-store-review`), passed to `HarpGuru` as `requestReview`. Never in
  TestFlight, by Apple's rule; on Play's internal track, without Play's quota

## [v12.1.0](https://github.com/js-jslog/harpguru/releases/tag/v19.2.0) - 2026-12-19

### Changed

- MINOR: harpguru-core's redesign. The three gold toggles become one drawer,
  which also holds Share, leaving five tabs; every menu is restyled; and the
  harp face is restyled, with round bends and thin overblows

### Fixed

- MINOR: harpguru-core's fix for the hole numbers on Android, which sat on the
  draw cells and now sit midway between the blow and draw cells

## [v12.0.0](https://github.com/js-jslog/harpguru/releases/tag/v19.0.0) - 2026-12-09

### Changed

- MAJOR: Expo SDK upgraded from 57 to 58, whose default EAS image builds iOS
  with Xcode 27, as Apple requires for uploads from April 2027 (ITMS-90725)
- MAJOR: React upgraded from 19.2 to 19.3
- MAJOR: React Native upgraded from 0.86 to 0.88
- MAJOR: react-native-gesture-handler upgraded from 2.32 to 3.3
- MINOR: react-native-reanimated upgraded to 4.7.1 and react-native-worklets to
  0.13.0, both pinned exactly to Expo 58's own pins
- MINOR: Android release builds are optimised by R8 as well as shrunk and
  obfuscated: Expo 58's generated `build.gradle` uses
  `proguard-android-optimize.txt` where 57's used `proguard-android.txt`
- MINOR: Jest upgraded from 29 to 30, with `jest-expo` 58

## [v11.3.0](https://github.com/js-jslog/harpguru/releases/tag/v18.8.0) - 2026-12-07

### Added

- MINOR: R8 in Android release builds, through `expo-build-properties` and its
  `android.enableMinifyInReleaseBuilds`. Expo's generated `build.gradle` sets
  `minifyEnabled` from that property and defaults it to false, so no release
  had run R8, and Android vitals put the app's DEX obfuscation at 1%, below
  Play's 25% threshold, with a deadline in February 2027. Resource shrinking
  stays off, so this release changes one thing in the Android build

## [v11.2.0](https://github.com/js-jslog/harpguru/releases/tag/v18.7.0) - 2026-11-29

### Removed

- MINOR: `expo-router`, left over from the Expo starter template and never
  imported. Under Expo 57 it depends on `@expo/ui`, which brings Jetpack
  Compose and `androidx.graphics:graphics-path:1.0.1` into the Android
  build. That library's native code was built with NDK r25c, the only one in
  the bundle older than r27, and the likely cause of the Play Console's
  warning that some libraries "were compiled using an older Android NDK
  version that can still cause crashes" on 16 KB devices

## [v11.1.0](https://github.com/js-jslog/harpguru/releases/tag/v18.6.0) - 2026-11-29

### Added

- MINOR: app links for setup links. `expo.ios.associatedDomains` claims
  `applinks:harpguru.com`, whose AASA file opens exactly the path `/s/`, and
  an Android intent filter with `android:autoVerify="true"` matches
  `https://harpguru.com` at `android:path="/s/"` exactly. So `/s/web`, the
  app's own hand-off to the browser, falls outside both

### Changed

- MINOR: the privacy policy, served from `assets/` to the store listings,
  rewritten to describe the app as it is: it collects nothing, works with no
  network, shares a setup only through the phone's share sheet, and opens
  harpguru.com only when asked, whose own notice it links to. The 2020
  template it replaces said the app collected error logs, which it doesn't.
  The contact in it and in the terms and conditions is now
  `contact@harpguru.com`

### Removed

- MINOR: the Apple ID's email address from `eas.json`'s `internal` submit
  profile. Submissions sign in with the App Store Connect API key EAS holds
  for the project, and no email addresses belong in the repository

## [v11.0.0](https://github.com/js-jslog/harpguru/releases/tag/v18.0.0) - 2026-09-14

### Changed

- MAJOR: `eas.json` `cli.appVersionSource` changed from `local` to `remote`, so
  the iOS build number and the Android version code are counters owned and
  incremented by EAS rather than values maintained here
- MINOR: `build-android` now submits to the Play `internal` track, so a local
  build and a CI test build land in the same place
- MINOR: `README.md` build section covers only what is run from this package
  and refers out to `docs/release-pipeline.md` for the pipeline itself, in
  keeping with the split described in `docs/index.md`

### Added

- MINOR: `submit` profiles in `eas.json` — `internal` for closed testing, and
  `production` extending it for open testing, naming the external TestFlight
  group in `ios.groups` so that only release builds are distributed externally
- MINOR: `build-ios` script, the iOS counterpart to `build-android`
- MINOR: `expo.ios.infoPlist.ITSAppUsesNonExemptEncryption` set to `false`,
  declaring export compliance up front so that TestFlight builds are not held
  in *Missing Compliance* awaiting a manual answer

### Removed

- MAJOR: `expo.ios.buildNumber` and `expo.android.versionCode` from `app.json`,
  which are now owned by EAS and must not be reintroduced
- MINOR: `THE_FOLLOWING_WERE_JUST_AUTO_CREATED` and `reset-project` scripts
  left over from the Expo template

## [v10.0.0](https://github.com/js-jslog/harpguru/releases/tag/v17.0.0) - 2026-09-01

### Changed

- MAJOR: Expo SDK upgraded from 54 to 57
- MAJOR: React upgraded from 19.1 to 19.2
- MAJOR: React Native upgraded from 0.81 to 0.86
- MAJOR: Splash screen configuration moved from the removed `expo.splash` key
  to the `expo-splash-screen` config plugin
- MINOR: react-native-reanimated upgraded to 4.5.1 and react-native-worklets to
  0.10.1, both pinned exactly to match the Expo Go SDK 57 native binary
- MINOR: EAS `cli.version` raised to `>= 16.32.0` and `appVersionSource` set
  explicitly to `local`, matching the hand-maintained versions in `app.json`

### Added

- MINOR: `@expo/ngrok` devDependency, so `yarn expo-tunnel` resolves it from
  the project rather than attempting a global npm install into the root owned
  prefix, which the `node` user cannot write to
- MINOR: `expo.install.exclude` entry holding TypeScript at 5.9

## [v9.0.0](https://github.com/js-jslog/harpguru/releases/tag/v16.0.0) - 2026-02-07

### Changed

- MAJOR: Expo SDK upgraded from 51 to 54
- MAJOR: React upgraded from 18.2 to 19.1
- MAJOR: React Native upgraded from 0.74 to 0.81

### Added

- MINOR: Metro config for monorepo entry file resolution
- MINOR: react-native-worklets dependency

### Fixed

- MINOR: EAS build entry file resolution for monorepo
- MINOR: Expo Go crash from react-native-worklets version mismatch

## [v8.0.0](https://github.com/js-jslog/harpguru/releases/tag/v15.0.0) - 2024-08-16

### Added

- MINOR: Run scripts for testing and building

### Changed

- MAJOR: Expo SDK upgraded from 47 to 51

## [v7.0.0](https://github.com/js-jslog/harpguru/releases/tag/v14.0.0) - 2023-01-09

### Changed

- MAJOR: Update build setup to use Expo Application Services (for Android)

## [v6.0.0](https://github.com/js-jslog/harpguru/releases/tag/v13.0.0) - 2023-01-05

### Changed

- MAJOR: Expo SDK upgraded from 41 to 47
- MAJOR: Move package to "app" folder to meet new lerna workspace standard, as app entry point
- MAJOR: Update metro so that expo-yarn-workspaces is not necessary any longer
- MINOR: Increment android version number to 24 to build new production candidate
- MINOR: Major bump iOS version to 12.1.0 to build new production candidate

## [v5.1.0](https://github.com/js-jslog/harpguru/releases/tag/v12.1.0) - 2021-12-13

### Changed

- MINOR: Increment android version number to 24 to build new production candidate
- MINOR: Major bump iOS version to 12.1.0 to build new production candidate

## [v5.0.0](https://github.com/js-jslog/harpguru/releases/tag/v12.0.0) - 2021-12-10

### Changed

- MAJOR: Expo SDK upgraded from 40 to 41
- MINOR: Increment android version number to 23 to build new production candidate
- MINOR: Major bump iOS version to 12.0.0 to build new production candidate

## [v4.10.0](https://github.com/js-jslog/harpguru/releases/tag/v11.0.0) - 2021-12-10

### Changed

- MINOR: Increment android version number to 22 to build new production candidate
- MINOR: Major bump iOS version to 11.0.0 to build new production candidate

## [v4.9.0](https://github.com/js-jslog/harpguru/releases/tag/v10.0.0) - 2021-10-14

### Changed

- MINOR: Increment android version number to 21 to build new production candidate
- MINOR: Major bump iOS version to 10.0.0 to build new production candidate

## [v4.8.0](https://github.com/js-jslog/harpguru/releases/tag/v9.1.0) - 2021-09-01

### Changed

- MINOR: Increment android version number to 20 to build new production candidate
- MINOR: Minor bump iOS version to 9.1.0 to build new production candidate

## [v4.7.0](https://github.com/js-jslog/harpguru/releases/tag/v9.0.0) - 2021-07-11

### Changed

- MINOR: Increment android version number to 19 to build new production candidate
- MINOR: Major bump iOS version to 9.0.0 to build new production candidate

## [v4.6.0](https://github.com/js-jslog/harpguru/releases/tag/v8.6.0) - 2021-03-25

### Changed

- MINOR: Increment android version number to 18 to build new production candidate
- MINOR: Minor bump iOS version to 8.6.0 to build new production candidate

## [v4.5.0](https://github.com/js-jslog/harpguru/releases/tag/v8.5.0) - 2021-03-14

### Changed

- MINOR: Increment android version number to 17 to build new production candidate
- MINOR: Minor bump iOS version to 8.5.0 to build new production candidate

## [v4.4.1](https://github.com/js-jslog/harpguru/releases/tag/v8.4.1) - 2021-02-21

### Changed

- PATCH: Patch bump iOS version to 8.4.1 to release identical production build to 8.4.0 (this is an undesirable break from compver as a convenience to accomodate app store connect requirement to complete release of named version)

## [v4.4.0](https://github.com/js-jslog/harpguru/releases/tag/v8.4.0) - 2021-02-19

### Changed

- MINOR: Increment android version number to 16 to build new production candidate
- MINOR: Minor bump iOS version to 8.4.0 to build new production candidate

### Added

- MINOR: Support file for apple's publishing requirements

## [v4.3.0](https://github.com/js-jslog/harpguru/releases/tag/v8.3.0) - 2021-02-11

### Added

- MINOR: Requirements for building for iOS using expo

## [v4.2.0](https://github.com/js-jslog/harpguru/releases/tag/v8.2.0) - 2021-01-29

### Changed

- MINOR: Increment android version number to 14 to build new version

## [v4.1.0](https://github.com/js-jslog/harpguru/releases/tag/v8.1.0) - 2021-01-29

### Changed

- MINOR: Increment android version number to 13 to build new version

## [v4.0.0](https://github.com/js-jslog/harpguru/releases/tag/v8.0.0) - 2021-01-29

### Changed

- MAJOR: Upgrade expo sdk to v39
- MAJOR: Upgrade expo sdk to v40
- MINOR: Increment android version number to 12 to build new version

## [v3.1.0](https://github.com/js-jslog/harpguru/releases/tag/v7.0.0) - 2021-01-28

### Changed

- MINOR: Increment android version number to 11 to build new version

## [v3.0.0](https://github.com/js-jslog/harpguru/releases/tag/v6.0.0) - 2021-01-10

### Changed

- MAJOR: Set initial app orientation as landscape in metadata rather than portrait
- MINOR: Increment android version number to 10 to build new version

## [v2.4.0](https://github.com/js-jslog/harpguru/releases/tag/v5.0.0) - 2020-12-04

### Changed

- MINOR: Ensure package dependencies are explicitly required
- MINOR: Remove devDependencies (hoisted to workspace development context)
- MINOR: Move dev config to monorepo root and create lint-stage friendly run scripts
- MINOR: Increment android version number to 9 to build new version

## [v2.3.0](https://github.com/js-jslog/harpguru/releases/tag/v4.0.0) - 2020-10-31

### Changed

- MINOR: Increment android version number to 8 to build new version

## [v2.2.0](https://github.com/js-jslog/harpguru/releases/tag/v3.2.0) - 2020-10-19

### Changed

- MINOR: Increment android version number to 7 to build new version

## [v2.1.0](https://github.com/js-jslog/harpguru/releases/tag/v3.1.0) - 2020-10-10

### Changed

- MINOR: Increment android version number to 6 since 5 was already in use in the android console by my discarded release

## [v2.0.0](https://github.com/js-jslog/harpguru/releases/tag/v3.0.0) - 2020-10-10

### Removed

- MAJOR: Permissions requested by expo, implied by the absence of a 'permissions' config are now removed, by the addition of that config

## [v1.4.0](https://github.com/js-jslog/harpguru/releases/tag/v2.0.0) - 2020-10-10

### Changed

- MINOR: Increment android version to 5 to build new version

## [v1.3.0](https://github.com/js-jslog/harpguru/releases/tag/v1.3.0) - 2020-09-13

### Changed

- MINOR: Increment android version to 4 to build with minor harpstrata changes

## [v1.2.0](https://github.com/js-jslog/harpguru/releases/tag/v1.2.0) - 2020-09-10

### Changed

- MINOR: Increment android version to 3 to build with minor harpstrata changes

## [v1.1.0](https://github.com/js-jslog/harpguru/releases/tag/v1.1.0) - 2020-09-06

### Changed

- MINOR: Increment android version to 2, since 1 already has a version on android play

## [v1.0.0](https://github.com/js-jslog/harpguru/releases/tag/v1.0.0) - 2020-09-06

### Changed

- INITIAL-DEVELOPMENT: Configure the splashscreen background colour to be thematically correct

## [v0.2.0](https://github.com/js-jslog/harpguru/releases/tag/v0.1.0) - 2020-09-06

AT THIS POINT THE TAGS ARE NOW MADE IN THE `harpguru` PROJECT AND MAY NO LONGER MATCH THE VERSION OF THIS CONTRIBUTING PACKAGE

## [harpguru-expo-boilerplate.v0.2.0](https://github.com/js-jslog/harpnative/releases/tag/harpguru-expo-boilerplate.v0.2.0) - 2020-08-28

### Added

- INITIAL-DEVELOPMENT: Identification of relevant feature branch in README.md

## [harpguru-expo-boilerplate.v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/harpguru-expo-boilerplate.v0.1.0) - 2020-08-28

### Removed

- INITIAL-DEVELOPMENT: Remove the HarpGuru core code and reference as dependency

### Added

- INITIAL-DEVELOPMENT: Configure remaining boilerplate for use in yarn workspaces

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

## [v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/v0.1.0) - 2020-07-14

### Added

- INITIAL-DEVELOPMENT: Created minimum demonstratable product. Many v1.0.0 required features absent.

## Github release list

- [unreleased](https://github.com/js-jslog/harpguru/compare/v19.3.0...HEAD)
- [v12.2.0](https://github.com/js-jslog/harpguru/releases/tag/v19.3.0)
- [v12.1.0](https://github.com/js-jslog/harpguru/releases/tag/v19.2.0)
- [v12.0.0](https://github.com/js-jslog/harpguru/releases/tag/v19.0.0)
- [v11.3.0](https://github.com/js-jslog/harpguru/releases/tag/v18.8.0)
- [v11.2.0](https://github.com/js-jslog/harpguru/releases/tag/v18.7.0)
- [v11.1.0](https://github.com/js-jslog/harpguru/releases/tag/v18.6.0)
- [v11.0.0](https://github.com/js-jslog/harpguru/releases/tag/v18.0.0)
- [v10.0.0](https://github.com/js-jslog/harpguru/releases/tag/v17.0.0)
- [v9.0.0](https://github.com/js-jslog/harpguru/releases/tag/v16.0.0)
- [v8.0.0](https://github.com/js-jslog/harpguru/releases/tag/v15.0.0)
- [v7.0.0](https://github.com/js-jslog/harpguru/releases/tag/v14.0.0)
- [v6.0.0](https://github.com/js-jslog/harpguru/releases/tag/v13.0.0)
- [v5.1.0](https://github.com/js-jslog/harpguru/releases/tag/v12.1.0)
- [v5.0.0](https://github.com/js-jslog/harpguru/releases/tag/v12.0.0)
- [v4.10.0](https://github.com/js-jslog/harpguru/releases/tag/v11.0.0)
- [v4.9.0](https://github.com/js-jslog/harpguru/releases/tag/v10.0.0)
- [v4.8.0](https://github.com/js-jslog/harpguru/releases/tag/v9.1.0)
- [v4.7.0](https://github.com/js-jslog/harpguru/releases/tag/v9.0.0)
- [v4.6.0](https://github.com/js-jslog/harpguru/releases/tag/v8.6.0)
- [v4.5.0](https://github.com/js-jslog/harpguru/releases/tag/v8.5.0)
- [v4.4.1](https://github.com/js-jslog/harpguru/releases/tag/v8.4.1)
- [v4.4.0](https://github.com/js-jslog/harpguru/releases/tag/v8.4.0)
- [v4.3.0](https://github.com/js-jslog/harpguru/releases/tag/v8.3.0)
- [v4.2.0](https://github.com/js-jslog/harpguru/releases/tag/v8.2.0)
- [v4.1.0](https://github.com/js-jslog/harpguru/releases/tag/v8.1.0)
- [v4.0.0](https://github.com/js-jslog/harpguru/releases/tag/v8.0.0)
- [v3.1.0](https://github.com/js-jslog/harpguru/releases/tag/v7.0.0)
- [v3.0.0](https://github.com/js-jslog/harpguru/releases/tag/v6.0.0)
- [v2.4.0](https://github.com/js-jslog/harpguru/releases/tag/v5.0.0)
- [v2.3.0](https://github.com/js-jslog/harpguru/releases/tag/v4.0.0)
- [v2.2.0](https://github.com/js-jslog/harpguru/releases/tag/v3.2.0)
- [v2.1.0](https://github.com/js-jslog/harpguru/releases/tag/v3.1.0)
- [v2.0.0](https://github.com/js-jslog/harpguru/releases/tag/v3.0.0)
- [v1.4.0](https://github.com/js-jslog/harpguru/releases/tag/v2.0.0)
- [v1.3.0](https://github.com/js-jslog/harpguru/releases/tag/v1.3.0)
- [v1.2.0](https://github.com/js-jslog/harpguru/releases/tag/v1.2.0)
- [v1.1.0](https://github.com/js-jslog/harpguru/releases/tag/v1.1.0)
- [harpguru-expo-boilerplate.v0.2.0](https://github.com/js-jslog/harpnative/releases/tag/harpguru-expo-boilerplate.v0.2.0)
- [harpguru-expo-boilerplate.v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/harpguru-expo-boilerplate.v0.1.0)
- [v0.2.0](https://github.com/js-jslog/harpnative/releases/tag/v0.2.0)
- [v0.1.0](https://github.com/js-jslog/harpnative/releases/tag/v0.1.0)
