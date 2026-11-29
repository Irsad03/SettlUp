# Design: add-expenses

## Kontext
Supabase ist noch nicht eingerichtet (setup-project 5.2 offen). Damit der Ausgaben-Teil trotzdem
fertig und testbar wird, liegen die Daten vorerst im Speicher der App.

## Entscheidungen

### Store mit React Context und useReducer
`store/ExpenseStore.js` hält alle Gruppen samt Ausgaben. Startwerte kommen aus `store/mockData.js`.
Screens lesen über `useGroups()` / `useGroup(id)` und ändern über `useExpenseActions()`
(`addExpense`, `updateExpense`, `deleteExpense`). Später ersetzt ein Supabase-Service diese
Funktionen, die Screens bleiben gleich. Ergänzung aus externen Quellen: Context + useReducer ist
das React-eigene Muster für geteilten Zustand (react.dev, „Scaling Up with Reducer and Context“).

### Logik getrennt von der Oberfläche
Alles Rechnen steckt in reinen Funktionen in `logic/` und ist mit Jest getestet:
- `amountInput.js`: Tasten des Ziffernfelds → Text → ganze Cent (max. 2 Nachkommastellen)
- `suggestCategory.js`: Kategorie aus Schlüsselwörtern im Titel (Englisch und Deutsch)
- `expenseList.js`: Liste nach Tag gruppieren, „you owe / you lent“, Datumstexte
Die Aufteilung nutzt `splitEqual` aus add-settle-up-engine; Rundungscent gehen an die ersten Personen.

### Navigation
- `ExpenseDetail` im Groups-Stack, damit die Tab-Leiste sichtbar bleibt (Figma 07)
- `AddExpense` (Schritt 1) und `SplitExpense` (Schritt 2) im Root-Stack als Modal ohne Tab-Leiste.
  Schritt 1 übergibt einen Entwurf (Betrag, Titel, Kategorie, Zahler) als Route-Parameter (Folie 05).
  „Save expense“ schließt beide Schritte (`pop(2)`).
- Bearbeiten nutzt dieselben zwei Screens mit `expenseId`.

### Datenform einer Ausgabe
`{ id, title, amountCents, paidBy, category, spentAt: 'YYYY-MM-DD', createdAt, splitMode: 'equal', shares: { memberId: cents } }`
Passt zu den Tabellen `expenses` und `expense_shares` im Datenmodell des Umsetzungsplans.

## Risiken
- Daten gehen beim Neustart der App verloren. Das ist bis add-groups gewollt.
- Das Datum ist immer „heute“; ein Datumsfeld zeigt Figma 11 nicht.
