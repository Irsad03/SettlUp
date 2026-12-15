# Tasks

## 1. Logik (logic/, mit Jest-Tests)
- [x] 1.1 `pieSplit.js`: gleiche Prozente, Grenzen ↔ Prozente, Grenze verschieben, Winkel ↔ Prozent
- [x] 1.2 `itemSplit.js`: Betrag parsen, Personen und „All“ zuordnen, Stand der Zuordnung
- [x] 1.3 `splitSummary.js`: wer wem nach der Ausgabe schuldet
- [x] 1.4 `npm test` grün (75 Tests)

## 2. Pie (Figma 17)
- [x] 2.1 `npx expo install react-native-svg`, RESOURCES.md ergänzen
- [x] 2.2 `PieSplit`: Donut mit Stücken, Prozenten, Avataren, ziehbaren Griffen, Legende zum Abwählen
- [x] 2.3 In Android Studio neu bauen (▶ Run) und im Emulator Griffe ziehen

## 3. Items (Figma 18)
- [x] 3.1 `ItemsSplit`: Posten hinzufügen und löschen, Posten antippen, Personen oder „All“ zuordnen
- [x] 3.2 Leiste „assigned / left“, Button „Assign all items to save“
- [x] 3.3 Im Android-Emulator: Szenarien „Partly assigned“ und „All items assigned“

## 4. Split done und Detail (Figma 19, 07)
- [x] 4.1 SplitDoneScreen mit „Done“ und „Add another expense“
- [x] 4.2 ExpenseDetailScreen zeigt Aufteilungsart, Prozente und Posten; Bearbeiten übernimmt Pie und Items
- [x] 4.3 Im Android-Emulator: Szenario „Summary from Figma 19“

## 5. Abschluss
- [x] 5.1 Szenario-Tests in `__tests__/`, `npm test` grün
- [x] 5.2 `openspec validate --all --strict`
- [x] 5.3 Pie- und Items-Ausgaben im Development Build angelegt (3 in Supabase); Test am echten Handy folgt mit dem Release-Build. Archiviert am 15.12.
