# Design: add-unequal-splits

## Tortendiagramm (Pie)
- Zeichnen mit `react-native-svg` (Path-Bögen), Prozent-Beschriftung und Avatare als normale Views darüber.
- Anteile als Grenzen gespeichert: `[30, 60, 80]` heißt You 30 %, Anna 30 %, Lisa 20 %, Max 20 %.
  Die Grenze bei 0 % (oben) ist fest; jede andere liegt zwischen ihren Nachbarn, jedes Stück hat mindestens 1 %.
- Ziehen mit dem `PanResponder` aus React Native (kein zusätzliches Paket). Beim Berühren wird die
  nächste Grenze gesucht; die Fingerposition wird über den Winkel zur Mitte in Prozent umgerechnet.
  Ergänzung aus externen Quellen: PanResponder ist in React Native eingebaut (reactnative.dev/docs/panresponder).
- Für Screenreader sind die Griffe „adjustable“: Wischen hoch/runter ändert in 5-%-Schritten.
- Person herausnehmen oder dazunehmen setzt die Anteile wieder auf gleich.
- Beträge mit `splitByPercent` aus add-settle-up-engine.

## Posten (Items)
- Posten `{ id, name, amountCents, assignedTo: [memberId] }`, Betrag mit Komma oder Punkt.
- Zuordnen durch Antippen (Posten, dann Personen). „All“ ordnet alle zu oder wieder ab.
- Beträge mit `splitByItems`; „Save expense“ erst, wenn `itemsSummary(...).complete`.

## Gespeicherte Daten
Die Ausgabe bekommt `splitMode: 'equal' | 'pie' | 'items'`, bei Pie zusätzlich `percents`,
bei Items `items`. `shares` bleibt die Grundlage für alle Salden. Passt zu den Tabellen
`expense_shares` und `expense_items` im Datenmodell des Umsetzungsplans.

## Navigation
„Save expense“ ersetzt den Split-Screen durch `SplitDone` (Root-Stack). „Done“ schließt das Modal,
„Add another expense“ öffnet eine leere neue Ausgabe. Beim Bearbeiten gibt es kein „Split done!“,
die App kehrt direkt zum Detail zurück.
