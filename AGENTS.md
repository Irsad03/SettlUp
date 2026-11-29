# SettlUp – agent notes

Spec-driven project: every feature is an OpenSpec change in `openspec/changes/`. Read `openspec/config.yaml` first; it holds the project context and course rules. Plain JavaScript, no TypeScript. Money is always integer cents. The app ships as a development build (`npx expo run:android`), not Expo Go.

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run `npm test` and `openspec validate --all` before declaring any task done.

## Navigation & Routing

- SettlUp uses **React Navigation** (Bottom Tabs + Native Stack), as taught in the course slides (04 React Native Basics, 05 Hands On Pt. 2). Do not introduce Expo Router.
- Screens live in `screens/`, reusable components in `components/`, pure logic in `logic/`.
- Docs: https://reactnavigation.org/docs/getting-started

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- SettlUp keeps `android/` **checked in** so the team can open and run it in Android Studio. Prefer configuring native behavior in `app.json` and config plugins, then run `npx expo prebuild --platform android` and commit the resulting `android/` changes. Avoid `--clean` if `android/` contains manual edits. `ios/` stays generated and ignored.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
