# Design: add-profile

## Context
`AuthStore` hält `user = { id, name, email }`; `authService.toUser` liest nur `profiles.name`.
`profiles` hat `default_currency` (Default 'EUR'), `language` ('en') und `created_at`; RLS
erlaubt Lesen und Ändern des eigenen Profils. `NewGroupScreen` startet mit `useState('EUR')` und
nutzt `CURRENCIES` aus `theme/groupIcons.js`. Gruppen und Ausgaben kommen aus dem `ExpenseStore`.

## Goals / Non-Goals
- Ziel: Figma 22 ohne Notifications; Name und Währung wirklich speichern.
- Kein Ziel: neue Spalten, Push, PDF, Mehrsprachigkeit.

## Decisions

### Profil laden und speichern
`toUser` liest `name, default_currency, created_at` und liefert
`{ id, name, email, defaultCurrency, memberSince }`. `updateProfile({ name, defaultCurrency })`
schreibt mit `update` auf die eigene Zeile und gibt den neuen `user` zurück; `AuthStore` setzt ihn.
Nach einer Namensänderung lädt die App die Gruppen neu, damit der eigene Name überall stimmt.

### `logic/profile.js`
- `profileStats(groups, userId)` → `{ groups, friends }`; friends = verschiedene andere aktive
  Mitglieder aller Gruppen.
- `validateName(text)` → Fehlertext oder null (leer, mehr als 40 Zeichen).
- `expensesCsv(groups, userId, people)` → CSV-Text mit Kopfzeile, Beträgen als „37.50“
  (Punkt, ohne Währungszeichen), Feldern in Anführungszeichen, wenn sie Komma, Anführungszeichen
  oder Zeilenumbruch enthalten. Neueste zuerst.

### Export
`Share.share({ title: 'SettlUp expenses', message: csv })` aus `react-native`. Das funktioniert ohne
neue native Module; Android bietet Gmail, Drive, Notizen usw. an. Ohne Ausgaben zeigt die Zeile
„No expenses to export“ statt des Menüs.

### Version
`app.json` wird importiert, angezeigt wird `expo.version` („1.0.0“).

## Risks / Trade-offs
- CSV als Text statt als Datei: manche Apps machen daraus eine Nachricht. Für den Kurs reicht das;
  eine echte Datei bräuchte `expo-file-system` und `expo-sharing` und einen neuen Build.
