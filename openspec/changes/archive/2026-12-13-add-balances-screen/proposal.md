# Proposal: add-balances-screen

## Why
Seit add-group-invites teilen mehrere Konten Ausgaben, aber niemand sieht, wer wem wie viel
schuldet: Der Reiter „Balances“ in der Gruppe ist leer. Die Rechenlogik dafür gibt es seit
add-settle-up-engine (`computeBalances`, `settleUp`, `markAsPaid`), sie wird aber nirgends
angezeigt. Bezahlte Schulden kann man noch nicht eintragen, und die Tabelle `settlements` in
Supabase wird von der App weder gelesen noch beschrieben. Ohne diese drei Features ist das MVP
nicht vollständig.

## What Changes
- **Group – Balances** (Figma 08): Reiter „Balances“ zeigt für jedes Mitglied den Saldo mit
  Balken (grün = bekommt Geld, rot = schuldet), z. B. Anna +€120.35, You +€64.20,
  Lisa −€86.15, Max −€98.40.
- Darunter **Settle up** mit „3 payments“: die vorgeschlagenen Zahlungen, z. B.
  „Max pays Anna €98.40“, „Lisa pays you €64.20“, „Lisa pays Anna €21.95“.
- **Mark as paid**: Nur wer zahlt oder wer das Geld bekommt, sieht den Button. Danach wird die
  Zahlung in Supabase gespeichert, Salden und Vorschläge rechnen sich neu, und ein Hinweis mit
  „Undo“ erscheint für ein paar Sekunden.
- **All square!** (Figma 09): Ist nach einer Zahlung niemand mehr im Minus, öffnet sich der
  Abschluss-Screen mit „Mallorca Trip is settled.“, Avataren mit Haken, „3 payments“,
  „€184.55 settled“, „7 days“, „Share with the group“ und „Back to group“. Eine Gruppe ohne
  offene Schulden zeigt im Reiter „All square!“ statt Zahlungen.
- Ausgleichszahlungen werden aus Supabase geladen; Salden auf „Your groups“ (Figma 02) und im
  Gruppenkopf (Figma 06) berücksichtigen sie damit auch.

Bewusste Abweichungen von Figma (im Team entschieden):
- „Mark as paid“ nur für Zahler und Empfänger, nicht für alle Mitglieder.
- „Undo“ nach „Mark as paid“ gibt es in Figma nicht; es schützt vor Verdrückern.
- Der Knopf „+ Invite“ im Gruppenkopf (Figma 08) kommt nicht; einladen geht weiter über „⋯“.

Nicht in diesem Change: Stats-Reiter (add-statistics), Zahlungen nachträglich bearbeiten oder
löschen, Zahlungen außerhalb der Vorschläge eintragen.

Figma-Screens: 08 Group – Balances, 09 All square, 02 Groups und 06 Group – Expenses (Salden).
Features aus der Feature-Liste (Konzept Abschnitt 3): 3 Balance overview (Must), 4 Settle-up
algorithm (Must, Anzeige), 5 Mark payments as done (Must).

## Capabilities

### New Capabilities
- `group-balances`: Salden und Ausgleichszahlungen einer Gruppe anzeigen, Zahlungen als bezahlt
  eintragen und rückgängig machen, Abschluss „All square!“.

### Modified Capabilities
- keine. Die Rechenregeln stehen in `balances-settlement` (Change add-settle-up-engine, noch
  nicht archiviert) und bleiben gleich. add-settle-up-engine wird mit diesem Change gegen
  Figma 08/09 geprüft und archiviert.

## Impact
Braucht add-groups, add-expense-storage und add-settle-up-engine.

- Neue Migration `supabase/migrations/20261209140000_add_settlements.sql`: Spalte `created_by`
  in `settlements`, Funktionen `mark_as_paid` und `undo_settlement`.
- Neu: `services/settlementService.js` mit Mock, `logic/settlementRows.js`,
  `logic/balanceView.js` (Balken, „All square“-Zahlen), `screens/AllSquareScreen.js`,
  `components/BalancesTab.js`.
- Geändert: `store/ExpenseStore.js` (Zahlungen laden und eintragen), `screens/GroupDetailScreen.js`
  (Reiter Balances), `App.js` (Modal All square).
- Keine neuen Bibliotheken.
