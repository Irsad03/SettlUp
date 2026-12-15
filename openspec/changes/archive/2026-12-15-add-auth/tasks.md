# Tasks

## 1. Supabase
- [x] 1.1 `npx expo install @supabase/supabase-js @react-native-async-storage/async-storage`, RESOURCES.md ergänzen
- [x] 1.2 `supabase/migrations/…_add_auth.sql`: Tabelle `profiles`, Trigger, RLS (lokal mit Postgres geprüft)
- [x] 1.3 SQL im Supabase SQL Editor ausführen (15.12. geprüft: Tabelle `profiles` mit RLS und Trigger vorhanden)
- [x] 1.4 `services/supabase.js` und `services/authService.js`, Mock in `services/__mocks__/`

## 2. Screens
- [x] 2.1 `AuthStore` (Context) mit Ladezustand
- [x] 2.2 WelcomeScreen (Figma 01), SignUpScreen, SignInScreen
- [x] 2.3 App.js: Auth-Stack ohne Anmeldung, Haupt-Stack mit Anmeldung
- [x] 2.4 Profil-Tab mit Name, E-Mail und „Log out“; „Hi, <Name>“ aus dem Konto

## 3. Abschluss
- [x] 3.1 Szenario-Tests in `__tests__/Auth.test.js`, `npm test` grün (98 Tests)
- [x] 3.2 `openspec validate --all --strict`
- [x] 3.3 Im Development Build registriert, neu gestartet, abgemeldet (11 Konten in Supabase); Test am echten Handy folgt mit dem Release-Build. Archiviert am 15.12.
