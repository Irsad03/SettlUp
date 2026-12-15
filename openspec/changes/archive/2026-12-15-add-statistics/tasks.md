# Tasks

## 1. Logik
- [x] 1.1 `logic/groupStats.js` (Header-Kommentar mit Spec-Verweis): `spendingByCategory`, `paidPerPerson`, `groupKeyFigures`
- [x] 1.2 Tests in `logic/__tests__/groupStats.test.js` mit Mallorca Trip (50/19/17/9/5 %, Lisa €620.00 zuerst, €312.15, 6, 3 Tage), Rundung auf 100 %, eine Kategorie, keine Ausgaben, früheres Mitglied als Zahler; `npm test` grün

## 2. Anzeige (Figma 10)
- [x] 2.1 `components/DonutChart.js` (Header-Kommentar): Bögen pro Kategorie, Mitte „Total“ + Betrag, voller Kreis bei einer Kategorie
- [x] 2.2 `components/StatsTab.js` (Header-Kommentar): Karten „Spending by category“ und „Paid per person“, drei Kacheln, leerer Zustand, Pull-to-refresh
- [x] 2.3 `screens/GroupDetailScreen.js`: Platzhalter durch `StatsTab` ersetzen, `COMING` entfernen, „Add expense“ im Reiter Stats ausblenden
- [x] 2.4 Tests in `__tests__/Statistics.test.js` für die Szenarien der Spec; `npm test` grün
- [x] 2.5 Im Android-Emulator: Stats von „Mallorca Trip“ und „Paris Trip“, nach unten ziehen

## 3. Abschluss
- [x] 3.1 `DATEIUEBERSICHT.md` ergänzen
- [x] 3.2 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 3.3 Review gegen Figma 10, danach archivieren
