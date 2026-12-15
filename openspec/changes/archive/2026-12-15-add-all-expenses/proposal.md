# Proposal: add-all-expenses

## Why
Der Tab „All expenses“ ist seit add-app-shell ein Platzhalter. Wer in mehreren Gruppen ist,
muss jede Gruppe einzeln öffnen, um zu sehen, was zuletzt ausgegeben wurde und welchen Anteil
er selbst trägt. Das Konzept (Abschnitt Screens) sieht dafür den `AllExpensesScreen` vor:
„List of the expenses of all groups, with a filter by group“. Die Daten dafür lädt die App
schon (alle Gruppen samt Ausgaben im `ExpenseStore`), es fehlt nur die Anzeige.

## What Changes
- **All expenses** (Figma 21): dunkler Kopf mit „All expenses“ und „All expenses from all your
  groups“, darunter Filter-Chips „All“, „Mallorca Trip“, „WG Dornbirn“ … (waagrecht scrollbar).
- Drei Kacheln: **Total** (Summe der Beträge), **Your share** (Summe der eigenen Anteile),
  **Expenses** (Anzahl). Sie beziehen sich auf den gewählten Filter.
- Liste aller Ausgaben, neueste zuerst, nach Tag gruppiert („Today“, „Yesterday“, „12 Jun“),
  jede Zeile wie in Figma 06, aber mit Gruppenname: „Mallorca Trip · Anna paid“, Betrag und
  „you owe €24.00“ / „you lent €43.80“.
- Antippen öffnet die Detailseite der Ausgabe (Figma 07); „Back“ führt zurück zu All expenses.
- Nach unten ziehen lädt neu. Ohne Ausgaben erscheint ein Hinweis statt einer leeren Liste.

Bewusste Abweichungen von Figma:
- Gruppen haben eigene Währungen. Gibt es im Filter mehrere, zeigen Total und Your share eine
  Zeile pro Währung (z. B. „€1,242.40“ und „CHF 80.00“) statt einer falschen Gesamtsumme.
- Die Zahlen in Figma 21 passen nicht ganz zusammen (Your share €331.40 statt €312.10 aus den
  gezeigten Zeilen). Wir rechnen Your share als Summe der eigenen Anteile.

Nicht in diesem Change: Activity (Figma 20), Stats (Figma 10), Suche, Export, Filter nach
Datum oder Kategorie.

Figma-Screens: 21 All expenses, 07 Expense detail (Rücksprung).
Konzept: Screen `AllExpensesScreen` (Abschnitt Screens); kein eigenes Feature in der
Feature-Liste, nutzt Feature 2 Add shared expenses (Must) und 9 Categories (Should).

## Capabilities

### New Capabilities
- `all-expenses`: Ausgaben aller Gruppen in einer Liste, Filter nach Gruppe, Summen.

### Modified Capabilities
- keine. `app-shell` verlangt den Tab schon; nur der Platzhalter wird ersetzt.

## Impact
Braucht add-groups und add-expense-storage (archiviert).

- Neu: `logic/allExpenses.js` (Liste und Summen, ohne UI), Tests in `logic/__tests__/`.
- Geändert: `screens/AllExpensesScreen.js` (Platzhalter ersetzt), `components/ExpenseRow.js`
  (optional Gruppenname in der zweiten Zeile), `App.js` (eigener Stack für den Tab mit
  `ExpenseDetail`), `DATEIUEBERSICHT.md`.
- Keine neue Migration, keine neuen Bibliotheken, keine neuen Supabase-Abfragen.
