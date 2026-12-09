# Tasks

## 1. Datenbank
- [x] 1.1 `supabase/migrations/…_add_expenses.sql`: Tabelle `expenses` nur falls sie fehlt (Spalten wie im Team-Projekt), Trigger `check_expense` (Summe, Mitglieder), RLS-Policies für Mitglieder, am Ende Liste aller Policies; wiederholbar dank `if not exists`/`drop … if exists`
- [x] 1.2 SQL im Supabase SQL Editor ausführen; die Policy-Liste am Ende prüfen (keine Policy mit `true` für alle)
- [x] 1.3 Mit zwei Testkonten prüfen: Nichtmitglied bekommt keine Ausgaben; eine Ausgabe mit Anteilen 95,00 bei Betrag 96,00 wird vom Trigger abgelehnt (Spec „Only members can access expenses“)
- [x] 1.4 Kommentar-Kopf der Migration mit Spec-Verweis; README-Abschnitt „Supabase“ um die neue Datei ergänzen

## 2. Umwandeln und Service
- [x] 2.1 `logic/expenseRows.js` mit `expenseFromRow`, `expensesByGroup` und `expenseToRow` (Header-Kommentar); Tests in `logic/__tests__/expenseRows.test.js` für Equal, Pie (Airbnb Palma 40/20/20/20) und Items, `npm test` grün
- [x] 2.2 `services/expenseService.js` mit `fetchExpenses`, `saveExpense`, `deleteExpense` und Fehlermeldungen wie in `groupService.js` (Header-Kommentar)
- [x] 2.3 `services/__mocks__/expenseService.js` mit den Mallorca-Ausgaben aus `logic/fixtures/mallorcaTrip.js`; `npm test` grün

## 3. Store und Screens
- [x] 3.1 `ExpenseStore`: `reloadGroups` lädt danach die Ausgaben; Reducer übernimmt Server-Ausgaben; `addExpense`/`updateExpense`/`deleteExpense` werden async und ändern den Zustand erst nach Erfolg; Reducer-Tests angepasst, `npm test` grün
- [x] 3.2 `SplitExpenseScreen`: „Save expense“ gesperrt mit Ladeanzeige während des Speicherns; bei Fehler bleibt der Screen mit allen Werten offen und zeigt die Meldung; Tests in `__tests__/ExpenseStorage.test.js` mit fehlschlagendem und langsamem Mock
- [x] 3.3 `ExpenseDetailScreen`: Löschen wartet auf den Server, Fehler als Meldung; Test „delete failure“ in `__tests__/ExpenseStorage.test.js`
- [x] 3.4 Gruppenliste und Gruppendetail: Nach unten ziehen lädt Gruppen und Ausgaben neu; Test „Lisa sees Anna's expense“ in `__tests__/ExpenseStorage.test.js`
- [x] 3.5 Im Android-Emulator: Szenarien „Expense survives a restart“, „Pie split is kept“, „Edit survives a restart“, „Delete survives a restart“ und „No connection while saving“ (Flugmodus) durchspielen

## 4. Abschluss
- [ ] 4.1 Im Android-Emulator mit zwei Konten in derselben Gruppe: Szenarien „Lisa sees Anna's expense“ und „Balances follow shared expenses“ (Mitglied vorerst per SQL in `group_members` eintragen, bis Einladen fertig ist)
- [x] 4.2 `npm test` und `openspec validate --all --strict` ohne Fehler

## Workflow follow-up
- Review im Team gegen Figma 06, 07, 11, 16–19, danach „Archive the add-expense-storage change“.
