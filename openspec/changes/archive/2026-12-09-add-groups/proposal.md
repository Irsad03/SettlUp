# Proposal: add-groups

## Why
Bisher zeigt „Your groups“ feste Beispielgruppen. Mit Konten (add-auth) kann jede Person eigene
Gruppen anlegen, die in Supabase gespeichert sind und nach einem Neustart noch da sind.
Gruppen anlegen ist Feature 2 (Must) in der Feature-Liste (Konzept Abschnitt 3).

## What Changes
- **Your groups** (Figma 02) lädt die Gruppen der angemeldeten Person aus Supabase. Ohne Gruppen
  steht dort ein Hinweis mit „Create group“. Nach unten ziehen lädt neu.
- **New group** (Figma 03): Name, eines von sechs Icons, Währung (EUR, CHF, USD, GBP), Mitglieder
  mit „You · Admin“, Button „Create group“. Danach öffnet sich die neue Gruppe.
- „+ New group“ auf Figma 02 öffnet New group.
- „Join with code“ und die Karte „Invite people“ sind sichtbar, kommen aber erst mit add-group-invites
  (Figma 04, 05); bis dahin sagen sie das in einem kurzen Hinweis.
  (Erledigt mit add-group-invites; die Anforderung „Invites come later“ wurde vor dem Archivieren
  gestrichen.)
- Mitglieder einer Gruppe heißen wie im Profil, jede Person bekommt eine feste Avatar-Farbe.

Figma-Screens: 02 Groups, 03 New group.
Features aus der Feature-Liste (Konzept Abschnitt 3): 2 Gruppen anlegen und verwalten (Must).

Ausgaben werden in diesem Change noch nicht in Supabase gespeichert: Eine neue Gruppe startet leer,
neue Ausgaben gehen nach einem Neustart verloren. Das Speichern der Ausgaben ist der nächste Change.

## Capabilities

### New Capabilities
- `groups`: eigene Gruppen laden, neue Gruppe anlegen, Mitglieder und Rollen.

### Modified Capabilities
- keine (`app-shell` bleibt gleich, die Gruppen kommen nur aus einer anderen Quelle)

## Impact
Braucht add-auth. SQL für `groups` und `group_members` in `supabase/migrations/`, einmal im
Supabase SQL Editor ausführen. Neue Dateien: `services/groupService.js`, `screens/NewGroupScreen.js`,
`theme/groupIcons.js`, `logic/memberColors.js`. `store/mockData.js` wird nur noch in Tests verwendet.
