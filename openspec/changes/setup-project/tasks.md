# Tasks

## 1. Projekt anlegen
- [x] 1.1 Expo-Projekt aus Blank-Template (JavaScript) erzeugen, Name „SettlUp“, Paket `at.fhv.settlup`
- [x] 1.2 `expo-dev-client`, `jest`, `jest-expo` hinzufügen; Skripte `android`, `emulator`, `test`
- [x] 1.3 Ordner `screens/`, `components/`, `logic/`, `services/`, `store/`, `theme/` anlegen
- [x] 1.4 `README.md` und `RESOURCES.md` anlegen
- [x] 1.5 `npx expo prebuild --platform android`, `android/` einchecken

## 2. OpenSpec
- [x] 2.1 `openspec init --tools claude --scope project`
- [x] 2.2 `openspec/config.yaml` mit Kontext, Kursregeln und Apply-Hinweisen füllen
- [x] 2.3 `openspec validate --all --strict` ohne Fehler

## 3. Lokal einrichten (jede Person)
- [x] 3.1 `npm install` im Projektordner
- [ ] 3.2 Android Studio, SDK Platform 36, Emulator, ANDROID_HOME, JDK 17 (siehe README)
- [x] 3.3 `npm test` grün
- [ ] 3.4 `android/` in Android Studio öffnen, Gradle-Sync, ▶ Run: SettlUp startet im Emulator und zeigt den Startbildschirm

## 4. Echtes Handy
- [ ] 4.1 USB-Debugging am Handy aktivieren, `adb devices` zeigt das Gerät
- [x] 4.2 In Android Studio das Handy auswählen, ▶ Run installiert SettlUp auf dem Handy

## 5. Git und Supabase
- [ ] 5.1 GitHub-Repo anlegen, alle vier als Collaborators, erster Push
- [ ] 5.2 Supabase-Projekt anlegen, URL und anon key in `.env` (Vorlage `.env.example`)
