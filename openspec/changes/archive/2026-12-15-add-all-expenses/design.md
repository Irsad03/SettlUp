# Design: add-all-expenses

## Context
Der `ExpenseStore` hält nach `reloadGroups` alle Gruppen des Users, jede mit `expenses`,
`currency`, `name` und `members`. `groupExpensesByDay`, `myPart` und `ExpenseRow` aus Figma 06
gibt es schon. Der Tab „All expenses“ zeigt nur `PlaceholderScreen`.

## Goals / Non-Goals
- Ziel: Figma 21 mit echten Daten, ohne neue Abfragen an Supabase.
- Ziel: Rechnen (Filter, Summen) in `logic/` mit Jest-Tests, Screen nur Anzeige.
- Kein Ziel: Activity, Stats, Suche, Export, Paging (die Gruppen sind klein).

## Decisions

### Daten aus dem Store statt neuer Abfrage
`AllExpensesScreen` liest `useGroups()`. Eine eigene Abfrage über alle Gruppen würde dieselben
Daten doppelt laden und nach „Mark as paid“ oder einer neuen Ausgabe auseinanderlaufen.

### `logic/allExpenses.js`
- `collectExpenses(groups, groupId = null)` → flache Liste, jede Ausgabe ergänzt um `groupId`,
  `groupName`, `currency`. Mit `groupId` nur diese Gruppe.
- `expenseTotals(expenses, userId)` → `{ count, total: [{ currency, cents }], myShare: [...] }`.
  Pro Währung summiert, größte Summe zuerst; Währungen mit 0 fallen bei `myShare` weg, außer es
  bleibt sonst keine.
- `filterChips(groups)` → `[{ id: null, label: 'All' }, { id, label: name }, …]` in der
  Reihenfolge von „Your groups“.
- Tag-Gruppierung über das bestehende `groupExpensesByDay`.

### Mehrere Währungen
Total und Your share zeigen eine Zeile pro Währung. Alternative „Umrechnen“ verworfen: keine
Kurse in der App (Feature 11 Multiple currencies ist Could/Should und nicht umgesetzt).
Alternative „nur Hauptwährung“ verworfen: würde Beträge stillschweigend weglassen.

### Navigation
Neuer Stack `AllExpensesStack` mit `AllExpensesList` und `ExpenseDetail` (derselbe Screen wie in
der Gruppe). So bleibt man nach „Back“ im Tab. `ExpenseDetail` nutzt schon `goBack()`, auch nach
dem Löschen. Bearbeiten öffnet weiter das Modal `AddExpense` im Root-Stack.

### Filter merkt sich die Gruppe
Der gewählte Chip ist `useState` im Screen. Wird die gewählte Gruppe verlassen oder gelöscht,
fällt der Filter auf „All“ zurück.

### `ExpenseRow`
Neue optionale Prop `groupName`. Ist sie gesetzt, lautet die zweite Zeile
„Mallorca Trip · Anna paid“, sonst wie bisher „Anna paid“. Die Gruppenliste (Figma 06) bleibt
unverändert.

## Risks / Trade-offs
- Viele Ausgaben → lange `SectionList`; für Studentengruppen unkritisch, `SectionList`
  virtualisiert ohnehin.
- Personen aus Gruppen, die man verlassen hat, fehlen evtl. in `people`; `paidByText` fällt
  dann auf „Someone paid“ zurück statt abzustürzen.
