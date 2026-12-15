# Tasks

## 1. Logik
- [x] 1.1 `logic/allExpenses.js` (Header-Kommentar mit Spec-Verweis): `collectExpenses`, `expenseTotals`, `filterChips`
- [x] 1.2 Tests in `logic/__tests__/allExpenses.test.js`: alle Gruppen zusammen, Filter auf eine Gruppe, Summen „Total“, „Your share“, „Expenses“, zwei Währungen, keine Ausgaben; `npm test` grün
- [x] 1.3 `paidByText` fällt bei unbekannter Person auf „Someone paid“ zurück, mit Test

## 2. Screen (Figma 21)
- [x] 2.1 `components/ExpenseRow.js`: optionale Prop `groupName` („Mallorca Trip · Anna paid“)
- [x] 2.2 `screens/AllExpensesScreen.js` (Header-Kommentar): Kopf, Chips, drei Kacheln, `SectionList` nach Tag, Pull-to-refresh, leerer Zustand, Fehler beim Laden
- [x] 2.3 `App.js`: `AllExpensesStack` mit `AllExpensesList` und `ExpenseDetail`
- [x] 2.4 Tests in `__tests__/AllExpenses.test.js` für die Szenarien der Spec; `npm test` grün
- [x] 2.5 Im Android-Emulator: Liste über alle Gruppen, Chip wechseln, Ausgabe öffnen und zurück, nach unten ziehen (geprüft am 13.12. als Emanuel: Mallorca Trip, Test Group, Paris Trip)

## 3. Abschluss
- [x] 3.1 `DATEIUEBERSICHT.md` ergänzen
- [x] 3.2 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 3.3 Review gegen Figma 21, danach archivieren (von Emanuel am 15.12. im Emulator gegen Figma 21 getestet)
