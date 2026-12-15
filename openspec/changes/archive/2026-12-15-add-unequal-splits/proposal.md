# Proposal: add-unequal-splits

## Why
Nicht jede Ausgabe wird gleich geteilt: Wer weniger trinkt oder nur einen Teil isst, soll auch
weniger zahlen. Pie und Items sind Feature 8 (Should) in der Feature-Liste (Konzept Abschnitt 3)
und in PPTX Folie 4 als Aufteilungsarten genannt. In add-expenses waren die Reiter Pie und Items
noch ausgegraut.

## What Changes
- Reiter **Pie** (Figma 17): Tortendiagramm mit einem Stück pro Person. Griffe zwischen den Stücken
  lassen sich ziehen, die Anteile sind ganze Prozent und ergeben 100. Antippen einer Person nimmt sie heraus.
- Reiter **Items** (Figma 18): Posten von Hand erfassen (Name und Betrag), Posten antippen und dann
  die Personen, die ihn hatten, oder „All“. Gespeichert werden kann erst, wenn alle Posten zugeordnet
  sind und ihre Summe dem Betrag entspricht.
- **Split done!** (Figma 19) nach dem Speichern: wer wem wie viel schuldet, „Add another expense“ und „Done“.
- Detailseite (Figma 07) zeigt die Aufteilungsart, bei Pie die Prozente und bei Items die Posten.

Figma-Screens: 17 Split – Pie, 18 Split – Items, 19 Split done.
Features aus der Feature-Liste (Konzept Abschnitt 3): 8 ungleiche Aufteilung (Should), Ergänzung zu 2 (Must).

Vereinfachung gegenüber Figma 18: Statt Drag-and-drop der Posten auf Personen wird ein Posten
angetippt und dann die Personen. Drag-and-drop kommt nur dazu, wenn in W4 Zeit bleibt
(wie im Umsetzungsplan beim Belegscan vorgeschlagen). Die Grenze oben im Tortendiagramm ist fest.

## Capabilities

### New Capabilities
- keine

### Modified Capabilities
- `expense-splitting`: Pie und Items kommen zu Equal dazu, dazu die Zusammenfassung nach dem Speichern.
  Baut auf `openspec/specs/expense-splitting` aus add-expenses auf (archiviert am 29.11.).

## Impact
Neue native Bibliothek `react-native-svg` für das Tortendiagramm (mit `npx expo install`).
**Die App muss deshalb einmal in Android Studio neu gebaut werden** (▶ Run).
`npx expo prebuild` ist nicht nötig: Autolinking findet die Bibliothek, `android/` ändert sich nicht.
Neue Logik in `logic/` (pieSplit, itemSplit, splitSummary), neue Komponenten PieSplit, ItemsSplit,
neuer Screen SplitDoneScreen.
