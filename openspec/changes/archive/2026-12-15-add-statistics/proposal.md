# Proposal: add-statistics

## Why
Der Reiter „Stats“ in einer Gruppe zeigt nur „Stats come with add-statistics“. Wer wissen will,
wofür die Gruppe am meisten ausgibt oder wer wie viel vorgestreckt hat, muss die Liste selbst
zusammenrechnen. Feature 10 „Statistics“ (Should) aus dem Konzept verlangt genau das: „Charts
with total spending, spending per category and per person.“ Alle Daten sind schon im
`ExpenseStore`.

## What Changes
- **Group – Stats** (Figma 10) im Reiter „Stats“ statt des Platzhalters:
  - Karte **Spending by category**: Donut mit einem Stück pro Kategorie in der Farbe der
    Kategorie, in der Mitte „Total“ und die Summe (Mallorca Trip: €1,248.60), daneben die
    Legende mit Prozent, größte zuerst (Accommodation 50 %, Activities 19 %, Transport 17 %,
    Food 9 %, Groceries 5 %).
  - Karte **Paid per person**: ein Balken pro Mitglied mit Avatar und Betrag, größter zuerst
    (Lisa €620.00, Anna €336.00, You €268.40, Max €24.20).
  - Drei Kacheln: **Per person** (Summe ÷ Mitglieder, €312.15), **Expenses** (6),
    **Days** (erster bis letzter Ausgabentag, 3).
- Ohne Ausgaben zeigt der Reiter „No expenses yet“ statt leerer Diagramme.
- Nach unten ziehen lädt neu, wie in den anderen Reitern.

Bewusste Abweichungen von Figma:
- Kategorienamen wie in der App („Accommodation“ statt „Stay“), damit sie zu den Chips in
  Add expense passen.
- Die Zahlen in Figma 10 passen nicht zu den Ausgaben in Figma 06 (z. B. Paid per person,
  Days 7). Wir rechnen sie aus den echten Ausgaben; Prozent so gerundet, dass sie 100 ergeben.
- Der „+ Add expense“-Button wird im Reiter Stats ausgeblendet (Figma 10 hat keinen).
- „+ Invite“ und „⋯“ im Kopf kommen nicht (wie in add-balances-screen entschieden).

Nicht in diesem Change: Statistiken über alle Gruppen, Zeitverlauf, Filter nach Zeitraum,
Ausgleichszahlungen (Stats zeigen nur Ausgaben).

Figma-Screens: 10 Group – Stats. Feature aus der Feature-Liste (Konzept Abschnitt 3):
10 Statistics (Should).

## Capabilities

### New Capabilities
- `group-statistics`: Ausgaben einer Gruppe nach Kategorie und nach Person, Kennzahlen.

### Modified Capabilities
- keine.

## Impact
Braucht add-expense-storage und Kategorien aus add-expenses (archiviert).

- Neu: `logic/groupStats.js` (ohne UI, mit Tests), `components/StatsTab.js`,
  `components/DonutChart.js` (react-native-svg, schon installiert).
- Geändert: `screens/GroupDetailScreen.js` (Platzhalter ersetzt, Button im Reiter Stats aus),
  `DATEIUEBERSICHT.md`.
- Keine Migration, keine neuen Bibliotheken, keine neuen Abfragen.
