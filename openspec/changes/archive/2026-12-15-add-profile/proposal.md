# Proposal: add-profile

## Why
Der Tab „Profile“ zeigt seit add-auth nur Name, E-Mail und „Log out“ und den Hinweis „Currency,
language and more come with the profile settings.“ Man kann den eigenen Namen nach der
Registrierung nicht mehr ändern, und jede neue Gruppe startet in EUR, auch wenn man meistens in
CHF abrechnet. Figma 22 zeigt das vollständige Profil. Die Spalten `default_currency`,
`language` und `created_at` gibt es in `profiles` schon seit add-auth, ebenso die RLS-Regel
„Update own profile“.

## What Changes
- **Profile** (Figma 22) statt der bisherigen Minimalseite:
  - Dunkler Kopf mit Avatar, Name und E-Mail, darunter drei Pillen: **„3 groups“**,
    **„6 friends“** (verschiedene Personen, mit denen man eine Gruppe teilt) und
    **„Member since 2026“** (Jahr der Registrierung).
  - Karte **Account**:
    - **Name**: Antippen öffnet ein Eingabefeld, „Save“ speichert in Supabase (1–40 Zeichen).
      Der neue Name erscheint sofort im Profil und nach dem Neuladen bei den anderen Mitgliedern.
    - **Default currency**: Auswahl EUR, CHF, USD, GBP wie in New group. Die Wahl wird gespeichert
      und ist danach in „New group“ vorausgewählt.
    - **Language**: zeigt „English“ (die App gibt es nur auf Englisch), nicht änderbar.
  - Karte **Data**:
    - **Export expenses**: öffnet das Teilen-Menü von Android mit allen eigenen Ausgaben als CSV
      (Datum, Gruppe, Titel, Kategorie, bezahlt von, Betrag, Währung, eigener Anteil).
    - **About SettlUp**: zeigt „Version 1.0.0“ aus `app.json`.
  - Roter Button **Log out** wie bisher.

Bewusste Abweichungen von Figma:
- Die Karte **Notifications** (Payment reminders, New expenses, Weekly summary) kommt nicht: die
  App verschickt keine Push-Nachrichten. Schalter ohne Wirkung würden täuschen.
- Export nur als **CSV**, nicht als PDF: CSV geht über das eingebaute `Share` von React Native,
  für PDF bräuchte es neue Bibliotheken und einen neuen Development Build.
- Language ist fest „English“.

Nicht in diesem Change: Profilbild hochladen, E-Mail oder Passwort ändern, Konto löschen.

Figma-Screens: 22 Profile. Feature aus der Feature-Liste (Konzept Abschnitt 3): Profile & settings.

## Capabilities

### New Capabilities
- `profile`: Profilseite mit Kennzahlen, Name und Standardwährung ändern, Export, Version.

### Modified Capabilities
- keine (die Anforderung „Log out“ aus add-auth bleibt unverändert erfüllt).

## Impact
Braucht add-auth und add-expense-storage.

- Neu: `screens/ProfileScreen.js` (ersetzt `screens/SettingsScreen.js`), `logic/profile.js`
  (Kennzahlen, Namensprüfung, CSV, ohne UI, mit Tests).
- Geändert: `services/authService.js` (Profil mit Währung und Registrierungsdatum laden,
  `updateProfile`), `store/AuthStore.js` (`updateProfile`), `screens/NewGroupScreen.js`
  (Standardwährung vorausgewählt), `App.js`, Mocks, `DATEIUEBERSICHT.md`.
- Keine Migration, keine neuen Bibliotheken.
