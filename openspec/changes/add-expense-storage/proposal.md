# Proposal: add-expense-storage

## Why
Ausgaben liegen bisher nur im Speicher des Handys: Nach einem Neustart sind sie weg, und die
anderen Mitglieder einer Gruppe sehen sie nie. Gruppen und Konten sind schon in Supabase
(add-auth, add-groups). Ohne gespeicherte Ausgaben funktionieren Salden, Settle up, Activity,
All expenses und Stats nicht für mehrere Personen. Deshalb kommt dieser Change vor allen anderen.

## What Changes
- Neue Ausgaben werden in Supabase gespeichert, mit Anteilen pro Person, Kategorie, Split-Art
  (Equal, Pie, Items) und Datum.
- Bearbeiten und Löschen einer Ausgabe (Figma 07) ändern sie auch in Supabase.
- Beim Öffnen der App und beim Neuladen (nach unten ziehen) kommen die Ausgaben aller eigenen
  Gruppen aus Supabase. Alle Mitglieder einer Gruppe sehen dieselben Ausgaben.
- Während des Speicherns ist der Button gesperrt. Schlägt das Speichern fehl (kein Internet),
  bleibt der Screen offen und zeigt eine Meldung, damit nichts verloren geht.
- Nur aktive Mitglieder einer Gruppe dürfen deren Ausgaben lesen, anlegen, ändern oder löschen.
  Zahler und alle Personen mit Anteil müssen Mitglieder der Gruppe sein.

Nicht in diesem Change: Ausgleichszahlungen („Mark as paid“, kommt mit dem Balances-Change),
Belegfotos, Live-Aktualisierung ohne Neuladen (Realtime).

Figma-Screens: 06 Group – Expenses, 07 Expense detail, 11 Add expense – Amount,
16 Split – Equal, 17 Split – Pie, 18 Split – Items, 19 Split done.
Features aus der Feature-Liste (Konzept Abschnitt 3): 2 Add shared expenses (Must),
6 Edit and delete expenses (Should).

## Capabilities

### New Capabilities
- keine

### Modified Capabilities
- `expenses`: Ausgaben bleiben nach einem Neustart erhalten und sind für alle Mitglieder der
  Gruppe sichtbar; Speichern kann fehlschlagen und zeigt dann eine Meldung.

## Impact
Braucht add-auth und add-groups. Im Team-Projekt gibt es die Tabelle `expenses` schon (mit 11
Ausgaben, Anteile als JSON); dieser Change nutzt sie unverändert. Neue Migration
`supabase/migrations/…_add_expenses.sql` (Tabelle nur falls sie fehlt, Prüf-Trigger, RLS);
im Team-Projekt am 09.12.2026 ausgeführt, in neuen Projekten einmal im SQL Editor ausführen.

- Neu: `logic/expenseRows.js` (Umwandeln), `services/expenseService.js` mit Mock für Tests.
- Geändert: `store/ExpenseStore.js` (Aktionen werden asynchron), `screens/SplitExpenseScreen.js`
  und `screens/ExpenseDetailScreen.js` (Warten und Fehlermeldung), `screens/GroupDetailScreen.js`
  (Neuladen durch Ziehen; die Gruppenliste konnte das schon).
- Keine neuen nativen Bibliotheken, kein Neubau nötig.
