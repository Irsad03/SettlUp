# Proposal: add-settle-up-engine

## Why
Gruppen müssen sehen, wer wem wie viel schuldet, und mit möglichst wenigen Zahlungen
ausgleichen (Features 3 und 4, Must have; Feature 5 „Mark as paid“, Must have).
PPTX Folie 5 nennt Settle-up mit Cent-Rundung (€10 durch 3) als größtes Risiko, deshalb
kommt die Rechenlogik vor allen Screens und wird mit Tests abgesichert.

## What Changes
- Reine JS-Funktionen ohne UI: Anteile berechnen, Salden berechnen, Zahlungen vorschlagen,
  Zahlung als bezahlt verbuchen
- Alle Beträge als ganze Cent; Rundungsreste gehen an die ersten Mitglieder der Liste
- Unit-Tests mit den Beispielwerten aus Figma 06, 08, 16 und 17

Figma-Screens: 08 Group – Balances, 09 All square (Datengrundlage), 16 Split – Equal und
17 Split – Pie (nur die Rechenregel, keine UI).

## Capabilities

### New Capabilities
- `balances-settlement`: Salden pro Mitglied und minimale Ausgleichszahlungen

### Modified Capabilities
- keine

## Impact
Neuer Ordner `logic/` (splitAmount.js, computeBalances.js, settleUp.js, Tests in
`logic/__tests__/`, Testdaten in `logic/fixtures/`). Grundlage für BalancesScreen (Figma 08)
und All square (Figma 09). Keine neuen Abhängigkeiten.
