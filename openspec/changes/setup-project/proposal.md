# Proposal: setup-project

## Why
Bevor das Team Features spec-first umsetzen kann, braucht es ein gemeinsames Grundgerüst:
ein Expo-Projekt, OpenSpec im selben Repo und einen Build, der als echte App auf dem
Android-Handy läuft. Der Belegscan soll echte OCR nutzen (Feature 7). Dafür reicht Expo Go
nicht, es braucht einen Development Build über das Android-SDK aus Android Studio.

## What Changes
- Expo-Projekt aus dem Blank-Template (JavaScript), App-Name „SettlUp“, Android-Paket `at.fhv.settlup`
- `expo-dev-client` für einen Development Build (`npm run android` = `npx expo run:android`)
- OpenSpec 2.x mit `openspec/config.yaml` (Kontext, Kursregeln) und Skills für Claude Code
- Jest mit `jest-expo` für Logik-Tests (`npm test`)
- Ordnerstruktur laut Plan: `screens/`, `components/`, `logic/`, `services/`, `store/`, `theme/`
- `README.md` (Setup), `RESOURCES.md` (Ressourcen + Lizenzen, Folie 01 S. 8)
- Supabase-Projekt anlegen und `.env.example` mit den nötigen Schlüsseln

Keine Figma-Screens, kein Feature aus der Liste: reines Tooling, daher `skip_specs: true`.

## Capabilities

### New Capabilities
- keine

### Modified Capabilities
- keine

## Impact
Betrifft das ganze Repo. Alle folgenden Changes bauen darauf auf.
Neue Abhängigkeiten: expo-dev-client, jest, jest-expo.
Jede Person braucht Node >= 22.20.0, JDK 17 und Android Studio mit SDK und Emulator.
