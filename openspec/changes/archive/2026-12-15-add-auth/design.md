# Design: add-auth

## Supabase-Client
- `services/supabase.js` erstellt den Client mit URL und Key aus `.env` (Expo liest nur `EXPO_PUBLIC_…`).
  Die Session liegt in AsyncStorage, `detectSessionInUrl: false`. Wenn die App in den Vordergrund
  kommt, startet das automatische Token-Erneuern, im Hintergrund stoppt es.
  Ergänzung aus externen Quellen: so beschrieben in der Supabase-Anleitung für React Native/Expo
  (supabase.com/docs/guides/auth/quickstarts/react-native) und in docs.expo.dev/guides/using-supabase.
- Fehlt `.env`, zeigt die App statt eines Absturzes einen Hinweis.

## Services und Store
- `services/authService.js` kapselt Supabase (`signUp`, `signIn`, `signOut`, `getUser`, `onChange`).
  Screens rufen nie direkt Supabase auf. In Tests wird der Service gemockt (`services/__mocks__`).
- `store/AuthStore.js`: React Context mit `user` (`{ id, name, email }`), `loading` und den Aktionen.
  Solange die gespeicherte Session geladen wird, zeigt die App einen Ladebildschirm.

## Navigation
- Ohne `user` zeigt `App.js` einen eigenen Stack: Welcome → SignUp / SignIn.
- Mit `user` den bisherigen Root-Stack. Das Umschalten passiert über den Zustand, nicht über
  `navigation.navigate` (Muster aus der React-Navigation-Doku „Authentication flows“).
  Ergänzung aus externen Quellen: reactnavigation.org/docs/auth-flow.

## Datenbank
- Tabelle `profiles` (id = `auth.users.id`, `name`, `email`, `default_currency`, `language`),
  wie im Datenmodell des Umsetzungsplans. Ein Trigger legt das Profil beim Registrieren an,
  der Name kommt aus den Metadaten (`options.data.name`).
- RLS: eigenes Profil lesen und ändern; Profile von Leuten aus gemeinsamen Gruppen lesen (kommt mit add-groups).

## Nicht Teil dieses Changes
Passwort vergessen, Google-Login, Profil bearbeiten (Figma 22, add-profile-settings).
