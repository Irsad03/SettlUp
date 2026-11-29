# Design: setup-project

## Context
Kurs: Projekt mit `npx create-expo-app@latest --template` → Blank (JavaScript) anlegen
(Folie 03_HandsOnPt1 S. 5), starten mit `npx expo start` (S. 6). Android Studio liefert
Emulator und SDK (Link docs.expo.dev/workflow/android-studio-emulator).

## Goals / Non-Goals

**Goals:**
- App läuft bei allen vier im Emulator und lässt sich als APK aufs eigene Handy installieren
- OpenSpec-Workflow (propose → apply → archive) funktioniert mit Claude Code

**Non-Goals:**
- Noch keine Screens, keine Navigation (kommt in add-app-shell)
- Noch keine OCR-Bibliothek (kommt in add-receipt-scan)

## Decisions
- **Development Build statt Expo Go.** Echte OCR auf dem Gerät braucht native Module, die in
  Expo Go fehlen. Folie 03 S. 4: Wenn Expo etwas nicht bietet, braucht man Android Studio zum
  Bauen. `npx expo prebuild --platform android` erzeugt den Ordner `android/`.
- **`android/` wird eingecheckt** (Entscheidung Irsad, 26.11.): So öffnet jede Person `android/` direkt in
  Android Studio und startet die App mit Run aufs Handy. Nach neuen nativen Bibliotheken wird
  `prebuild` erneut ausgeführt und die Änderung committet.
- **React Navigation statt Expo Router**, weil die Hands-On-Folien (05, S. 13 ff.) React
  Navigation verwenden und der Plan es so festlegt. Die von Expo generierte `AGENTS.md`
  wurde entsprechend angepasst.
- **Jest mit jest-expo** für reine Logik (Split, Salden, Settle-up).
- **OpenSpec-Skills im Repo** (`openspec init --tools claude --scope project`), damit alle
  vier dieselben Befehle haben.

## Risks / Trade-offs
- Erster Gradle-Build dauert lange (10–20 Minuten) und braucht Speicherplatz.
- Windows: lange Pfade können den Gradle-Build stören → Projekt nicht zu tief verschachteln.
