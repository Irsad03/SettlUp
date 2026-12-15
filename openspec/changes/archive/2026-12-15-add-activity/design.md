# Design: add-activity

## Context
Der `ExpenseStore` lädt alle Gruppen mit `members`, `expenses` (mit `createdBy`, `createdAt` in ms)
und `settlements` (mit `createdBy`, `createdAt` als ISO-Text). `group_members.joined_at` wird
geladen, aber in `logic/groupRows.js` nur zum Sortieren benutzt. `logic/expenseList.js` liefert
`myPart` (you owe / you lent) und Tagesüberschriften, `screens/AllExpensesScreen.js` hat Chips,
dunklen Kopf und den Weg zur Ausgaben-Detailseite.

## Goals / Non-Goals
- Ziel: Figma 20 aus den vorhandenen Daten; Zusammenstellen und Filtern in `logic/` mit Jest.
- Kein Ziel: eigene Tabelle für Ereignisse, Verlauf von Änderungen und Löschungen, Push.

## Decisions

### Beitrittszeit
`groupFromRow` bekommt `joinedAt: { [userId]: ISO-Text }` für aktive Mitglieder. Die Mock-Daten
bekommen passende Werte. Wer die Gruppe angelegt hat (`createdBy`), erscheint als „created“, alle
anderen als „joined“.

### `logic/activityFeed.js`
- `buildActivity(groups, userId)` → Einträge
  `{ id, kind: 'expense'|'payment'|'member', at (ms), groupId, groupName, currency, actorId, … }`,
  neueste zuerst. Ausgaben: Akteur ist `createdBy`, sonst `paidBy`. Ohne Zeitstempel fällt eine
  Ausgabe auf `spentAt` 12:00 zurück, damit alte Daten nicht verschwinden.
- `filterActivity(entries, filter)` für `all|expenses|payments|members`.
- `groupActivityByDay(entries, now)` → Abschnitte mit `dayHeading` aus `expenseList.js`; der Tag
  kommt aus der lokalen Zeit des Eintrags.
- `activityText(entry, userId, people)` → `{ sentence, amountText, amountWord, tone }`, z. B.
  „Lisa paid you €64.20“, „+€64.20“, „received“, `positive`.

### Anzeige
`components/ActivityRow.js` zeigt eine Zeile; `ActivityScreen` übernimmt Kopf und Chips im Stil
von `AllExpensesScreen` und eine `SectionList` mit `testID="activityList"`. Ein Stack
(`ActivityList`, `ExpenseDetail`) wie bei All expenses, damit das Antippen einer Ausgabe die
Detailseite öffnet und „Back“ zurück zur Activity führt.

## Risks / Trade-offs
- Ohne Ereignistabelle fehlen Änderungen und Löschungen. Für den Kurs reicht der Verlauf aus
  Anlegen, Zahlen und Beitreten; eine Tabelle mit Triggern wäre ein eigener Change.
