# Proposal: fix-review-findings

## Why
Zwei Reviews zur Vorabgabe (Lehrer-Feedback und Code-Review vom 9.12.) haben Stellen gefunden, die
Nutzer verwirren oder die App abstürzen lassen können: die Items-Ansicht ist unklar, es gibt Knöpfe
ohne Funktion, ein Screen stürzt ab, wenn die Gruppe fehlt, und kleiner farbiger Text ist schlecht
lesbar. Der Lehrer verlangt für das Final Release außerdem, dass keine Platzhalter mehr sichtbar sind.
Das soll vor der finalen Abgabe behoben sein.

## What Changes
- **Items-Ansicht (Figma 18)**
  - Der Häkchen-Button zum Speichern eines Postens ist erst aktiv, wenn Name und Betrag eingegeben sind.
  - Der Mülleimer sitzt in der Zeile des ausgewählten Postens statt neben der Überschrift über den Personen.
  - Ohne Posten steht über den Personen „ADD AN ITEM FIRST“, ohne Auswahl „TAP AN ITEM ABOVE“;
    die Personen sind dann sichtbar ausgegraut.
  - Der Hinweis auf den Belegscan („The receipt scan only reads the total.“) fällt weg.
- **Equal (Figma 16):** Der Betrag pro Person oben stimmt mit den Anteilen in der Liste überein.
  Gehen die Cents nicht auf, steht dort die Spanne, z. B. „€33.33–€33.34“.
- **Keine Knöpfe ohne Funktion**
  - Die Karte „Scan receipt“ in Add expense (Figma 11) wird entfernt.
  - Die Glocke im Kopf der Gruppenliste (Figma 02) wird entfernt.
  - Der Knopf oben rechts in der Gruppe (Figma 06) öffnet schon „Invite people“, zeigt aber „…“.
    Er bekommt das Icon „user-plus“.
- **Robustheit**
  - Fehlt die Gruppe oder Ausgabe zu einem Screen, zeigen die Screens „not found“ mit „Go back“ statt
    einer leeren Seite. `SplitExpenseScreen` stürzt in diesem Fall nicht mehr ab.
  - Eine Error Boundary um die App zeigt bei einem unerwarteten Fehler eine Meldung mit „Try again“.
- **Lesbarkeit und Bedienung**
  - Grüner, roter und grauer Text erreicht mindestens 4,5:1 Kontrast (WCAG AA). Die hellen Farben
    bleiben für Icons und Flächen.
  - Icon-Buttons haben mindestens 44×44 Tippfläche.
  - Avatar-Initialen werden groß geschrieben.
  - Der Titel einer Ausgabe ist auf 60 Zeichen begrenzt.

Figma-Screens: 02 Groups, 06 Group – Expenses, 11 Add expense – Amount, 16 Split – Equal, 18 Split – Items.
Features aus der Feature-Liste (Konzept Abschnitt 3): Verbesserungen an 2 Add shared expenses (Must)
und 8 ungleiche Aufteilung (Should); keine neuen Features.

Nicht Teil dieses Changes: Stats-Tab, Activity und All expenses bleiben vorerst als Platzhalter, weil
das Team sie noch bauen will. Sie müssen vor dem Final Release gebaut oder ausgeblendet werden.

Annahme: Der Belegscan ist gestrichen (Team-Entscheidung vom 16.11.). `openspec/config.yaml` erwähnt
ihn noch als Grund für den Development Build; das wird hier nicht geändert.

## Capabilities

### New Capabilities
- keine

### Modified Capabilities
- `expense-splitting`: Equal zeigt einen Betrag pro Person, der zu den Anteilen passt; neue
  Anforderung, wie Posten in der Items-Ansicht angelegt, gelöscht und ausgewählt werden.
- `expenses`: Der Titel einer Ausgabe ist auf 60 Zeichen begrenzt.
- `app-shell`: Beträge in lesbaren Farben; keine Knöpfe ohne Funktion; „not found“ statt leerer
  Screens; Fehlermeldung statt Absturz.

## Impact
Keine neuen Bibliotheken, keine Änderungen an Supabase, kein Neubau in Android Studio nötig.
Geänderte Dateien: `components/ItemsSplit.js`, `components/MemberAvatar.js`, `theme/colors.js`,
`screens/SplitExpenseScreen.js`, `screens/AddExpenseScreen.js`, `screens/GroupListScreen.js`,
`screens/GroupDetailScreen.js`, `screens/ExpenseDetailScreen.js`, `screens/SplitDoneScreen.js`,
`screens/AllSquareScreen.js`, `App.js` sowie die Komponenten, die Beträge oder grauen Text anzeigen.
Neue Dateien: `components/NotFoundState.js`, `components/ErrorBoundary.js`, eine Hilfsfunktion
`shareRange` in `logic/splitAmount.js`.
