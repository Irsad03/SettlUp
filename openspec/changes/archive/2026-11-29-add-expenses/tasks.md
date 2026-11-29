# Tasks

## 1. Logik (logic/, mit Jest-Tests)
- [x] 1.1 `amountInput.js`: Ziffern, Punkt, Löschen, max. 2 Nachkommastellen, Text ↔ Cent
- [x] 1.2 `suggestCategory.js`: Kategorie aus dem Titel (Englisch und Deutsch), Standard „Other“
- [x] 1.3 `expenseList.js`: Liste nach Tag gruppieren, „you owe / you lent“, Datumstexte
- [x] 1.4 Beispielausgaben bekommen eine `id`; `npm test` grün

## 2. Store
- [x] 2.1 `store/ExpenseStore.js` mit Context + useReducer: `useGroups`, `useGroup`, `useExpenseActions`
- [x] 2.2 Provider in `App.js`; GroupListScreen und GroupDetailScreen lesen aus dem Store
- [x] 2.3 Auf dem Handy geprüft (29.11.): Startseite zeigt weiter +€51.70

## 3. Gruppenseite und Detail (Figma 06, 07)
- [x] 3.1 `theme/categories.js` mit Icon und Farben je Kategorie, `CategoryIcon`
- [x] 3.2 GroupDetailScreen: Reiter Expenses / Balances / Stats, `ExpenseRow`, Abschnitte nach Tag
- [x] 3.3 ExpenseDetailScreen: Kopf, „Paid by“, „Split equally“, Anteile, Bearbeiten, Löschen mit Rückfrage
- [x] 3.4 Auf dem Handy geprüft (29.11.): Szenarien „Rows from Figma 06“ und „Detail from Figma 07“

## 4. Neue Ausgabe (Figma 11, 16)
- [x] 4.1 AddExpenseScreen: Gruppe, Zahler-Auswahl, Betrag, Ziffernfeld, Titel mit Kategorie-Chip, Belegscan-Karte (Hinweis auf add-receipt-scan)
- [x] 4.2 SplitExpenseScreen: Equal aktiv, Pie und Items deaktiviert, Personen abwählen, „Save expense“
- [x] 4.3 Bearbeiten über dieselben Screens mit `expenseId`
- [x] 4.4 Auf dem Handy geprüft (29.11.): Szenarien aus beiden Specs durchklicken

## 5. Abschluss
- [x] 5.1 Szenario-Tests in `__tests__/` (Testing Library), `npm test` grün
- [x] 5.2 RESOURCES.md: MaterialCommunityIcons ergänzen
- [x] 5.3 `openspec validate --all --strict`
- [x] 5.4 Auf dem Handy getestet, archiviert
