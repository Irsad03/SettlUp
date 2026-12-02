# Proposal: add-auth

## Why
Ohne Konto gibt es keine echten Gruppen: Wer etwas bezahlt oder schuldet, muss eine echte Person sein.
Registrieren und Anmelden ist Feature 1 (Must) in der Feature-Liste (Konzept Abschnitt 3).
PPTX Folie 4 legt Supabase Auth als Backend fest.

## What Changes
- **Welcome** (Figma 01): Logo, „Split group expenses. Fair, simple and transparent.“, Beispielkarte
  „Mallorca Trip“ und das Blatt „Welcome“ mit „Get started“ und „I already have an account“.
- **Sign up**: Name, E-Mail und Passwort (mindestens 6 Zeichen), Button „Create account“.
- **Sign in**: E-Mail und Passwort, Button „Sign in“, verständliche Fehlermeldung bei falschen Daten.
- Die Anmeldung bleibt gespeichert: Beim nächsten Start geht die App direkt zu „Your groups“.
- Profil-Tab bekommt „Log out“. Der restliche Profil-Screen (Figma 22) bleibt bei add-profile-settings.
- Begrüßung „Hi, <Name>“ auf Figma 02 nutzt den Namen aus dem Konto statt Mock-Daten.

Figma-Screens: 01 Welcome (mit Sign-in sheet). Sign up und Sign in gibt es in Figma nicht als
eigenen Screen; sie nutzen Farben, Felder und Buttons aus Figma 01 und 03.
Features aus der Feature-Liste (Konzept Abschnitt 3): 1 Registrierung und Login (Must).

## Capabilities

### New Capabilities
- `auth`: Willkommen, Registrieren, Anmelden, angemeldet bleiben, Abmelden.

### Modified Capabilities
- keine

## Impact
Neue Pakete `@supabase/supabase-js` und `@react-native-async-storage/async-storage`
(mit `npx expo install`). AsyncStorage ist nativ: **einmal in Android Studio neu bauen** (▶ Run),
kein `npx expo prebuild`. Werte aus `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
SQL für die Tabelle `profiles` in `supabase/migrations/`, einmal im Supabase SQL Editor ausführen.
Neue Dateien: `services/supabase.js`, `services/authService.js`, `store/AuthStore.js`,
`screens/WelcomeScreen.js`, `screens/SignUpScreen.js`, `screens/SignInScreen.js`.
