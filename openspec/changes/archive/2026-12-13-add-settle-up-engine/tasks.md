# Tasks

## 1. Split
- [x] 1.1 splitEqual(amountCents, memberIds) in logic/splitAmount.js; Test: 9600/4 und 1000/3
- [x] 1.2 splitByPercent(amountCents, percents); Test: 30 % von 96,00 = 28,80 (Figma 17), Summe ≠ 100 wird abgelehnt
- [x] 1.3 splitByItems(items); Test: Posten auf mehrere Personen, Summe stimmt

## 2. Balances
- [x] 2.1 computeBalances(expenses, settlements, memberIds) in logic/computeBalances.js; Test: Summe aller Salden = 0
- [x] 2.2 Testdaten „Mallorca Trip“ in logic/fixtures/mallorcaTrip.js; Test: Salden wie Figma 08

## 3. Settle-up
- [x] 3.1 settleUp(balances) Greedy in logic/settleUp.js; Test: drei Zahlungen wie Figma 08
- [x] 3.2 Leere Liste bei ausgeglichener Gruppe („All square!“, Figma 09)
- [x] 3.3 markAsPaid(settlements, payment); Test: nach „Max pays Anna“ bleiben zwei Zahlungen

## 4. Integration
- [x] 4.1 npm test grün
- [x] 4.2 openspec validate add-settle-up-engine --strict ohne Fehler
- [x] 4.3 Review im Team gegen Figma 08/09, danach archivieren (Balances und All square am 13.12. auf dem Emulator geprüft)
