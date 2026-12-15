# Design: add-statistics

## Context
`GroupDetailScreen` hat drei Reiter; „Stats“ zeigt einen Platzhalter (`COMING`). Eine Gruppe im
Store hat `expenses` (Cent, `category`, `paidBy`, `spentAt`), `members` und `currency`.
`theme/categories.js` liefert Name und Farbe pro Kategorie. `react-native-svg` ist seit
add-unequal-splits installiert (PieSplit).

## Goals / Non-Goals
- Ziel: Figma 10 mit echten Zahlen; Rechnen in `logic/` mit Jest, Komponenten nur Anzeige.
- Kein Ziel: Diagramm-Bibliothek, Animationen, gruppenübergreifende Statistik.

## Decisions

### `logic/groupStats.js`
- `spendingByCategory(expenses)` → `[{ category, cents, percent }]`, größte zuerst.
  Prozent mit der Methode der größten Reste, damit die Summe genau 100 ergibt
  (49,66/19,22/16,82/9,63/4,68 → 50/19/17/9/5).
- `paidPerPerson(group)` → `[{ userId, cents }]` für alle aktiven Mitglieder (auch 0) plus
  Zahler, die nicht mehr Mitglied sind; größte zuerst, bei Gleichstand Reihenfolge der
  Mitglieder.
- `groupKeyFigures(group)` → `{ totalCents, perPersonCents, count, days }`.
  Per person = Summe ÷ Anzahl aktiver Mitglieder, ganzzahlig gerundet. Days = Tage vom
  frühesten bis zum spätesten `spentAt`, beide mitgezählt; ohne Ausgaben 0.

### „Paid“ statt „Anteil“
Figma beschriftet die Karte „Paid per person“, das Konzept spricht bei Feature 3 von „how much
they paid“. Wir zeigen deshalb, wer wie viel bezahlt hat. Der eigene Anteil steht schon in
Balances und All expenses.

### Donut selbst zeichnen
`components/DonutChart.js` zeichnet Bögen mit `Path` aus `react-native-svg`, wie PieSplit.
Eine Diagramm-Bibliothek (z. B. victory-native) wäre eine neue Abhängigkeit für ein einziges
Diagramm. Kategorien unter 1 % bekommen trotzdem ein sichtbares Mindeststück nur in der
Grafik; die Legende zeigt den echten Wert.

### Barrierefreiheit
Donut und Balken sind für Screenreader ein Element mit Text („Accommodation 50 percent,
€620.00“), weil die Grafik allein nichts vorliest.

## Risks / Trade-offs
- Eine Kategorie mit 100 % wäre ein voller Kreis; ein Bogen von 360° lässt sich mit einem
  Path nicht zeichnen → in diesem Fall einen Kreis statt Bogen.
- Viele Kategorien (7) machen die Legende lang; sie passt aber in die Karte.
