# Proposal: add-expenses

## Why
Ausgaben sind Must-have 2 (Konzept Abschnitt 3, PPTX Folie 4). Bisher zeigt die Gruppenseite nur
einen Platzhalter, und „Add expense“ öffnet ein leeres Modal. Ohne Ausgaben gibt es keine Salden
und keinen Ausgleich. Laut Umsetzungsplan läuft dieser Change parallel zu add-auth und add-groups.

## What Changes
- Gruppenseite (Figma 06) mit den Reitern Expenses / Balances / Stats und der Ausgabenliste,
  gruppiert nach Tag („Today“, „Yesterday“, „12 Jun“), pro Zeile „Anna paid“ und „you owe / you lent“
- Neue Ausgabe in zwei Schritten (Figma 11 und 16): Betrag über ein Ziffernfeld, Titel, Zahler,
  Kategorie wird aus dem Titel vorgeschlagen; danach gleichmäßig aufteilen (Equal), einzelne
  Personen lassen sich abwählen
- Detailseite einer Ausgabe (Figma 07) mit Zahler, Aufteilung pro Person, Bearbeiten und Löschen
- „Total spent“, „Your balance“ und die Salden auf der Startseite rechnen sofort mit
- Daten liegen vorerst in einem App-Store (React Context) mit den Figma-Beispieldaten.
  Speichern in Supabase kommt mit add-auth / add-groups, Live-Sync mit add-realtime-sync.

Figma-Screens: 06 Group – Expenses, 07 Expense detail, 11 Add expense – Amount, 16 Split – Equal.
Nicht enthalten: Pie und Items (add-unequal-splits, Figma 17–19), Belegscan (add-receipt-scan,
Figma 12–15), Balances- und Stats-Reiter (add-balances-screen, add-statistics).

Features aus der Feature-Liste (Konzept Abschnitt 3): 2 Ausgaben erfassen und gleich aufteilen
(Must), 6 Kategorien (Should), 9 Bearbeiten und Löschen (Should).

## Capabilities

### New Capabilities
- `expenses`: Ausgaben anlegen, auflisten, ansehen, bearbeiten und löschen
- `expense-splitting`: Ausgabe gleichmäßig auf ausgewählte Mitglieder aufteilen (Equal)

### Modified Capabilities
- keine

## Impact
Keine neuen nativen Bibliotheken: Die Kategorie-Icons kommen aus `@expo/vector-icons`
(MaterialCommunityIcons), das schon installiert ist. **Kein Neubau in Android Studio nötig**,
`npm start` reicht.
Neue Dateien in `logic/` (Betragseingabe, Kategorie-Vorschlag, Liste nach Tag), `store/`
(ExpenseStore), `screens/` (ExpenseDetailScreen, SplitExpenseScreen) und `components/`.
