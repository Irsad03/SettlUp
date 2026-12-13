# Tasks: fix-review-findings

## 1. Lesbare Farben

- [x] 1.1 In `theme/colors.js` `positiveText`, `negativeText` und `textSubtle` ergänzen und `amountColor()` auf die Text-Varianten umstellen; prüfen: `npm test` grün, Kontrastwerte im Kommentar notiert und in `logic/__tests__/colors.test.js` geprüft
- [x] 1.2 Text mit `colors.positive`/`colors.negative`/`colors.textMuted` in Screens und Komponenten auf die Text-Varianten umstellen (Icons, Flächen, Rahmen und `placeholderTextColor` bleiben); prüfen: `grep` zeigt diese Tokens nur noch bei Icons, Flächen und Platzhaltern, `npm test` grün
- [x] 1.3 Im Android-Emulator Groups (Figma 02), Mallorca Trip (Figma 06) und Items (Figma 18) mit Figma vergleichen: Beträge grün/rot, Abschnittsüberschriften grau und gut lesbar

## 2. Items-Ansicht (Figma 18)

- [x] 2.1 In `components/ItemsSplit.js` die Auswahl aus `items` ableiten und den Häkchen-Button nur bei Name und Betrag > 0 aktivieren; prüfen: neuer Test in `__tests__/UnequalSplits.test.js` „Name without amount“ und „Complete item“ grün
- [x] 2.2 Den Mülleimer in die Zeile des ausgewählten Postens verschieben; prüfen: Test „Delete the selected item“ grün (Löschen von „Dessert“, danach keine Auswahl)
- [x] 2.3 Hinweistext „ADD AN ITEM FIRST“ / „TAP AN ITEM ABOVE“ / `ASSIGN "…"` und ausgegraute Personen ohne Auswahl; den Scan-Hinweis unter der Postenliste löschen; Header-Kommentar der Datei aktualisieren; prüfen: Tests für die drei Hinweis-Szenarien grün
- [x] 2.4 Im Android-Emulator „Dinner at Can Paco“ €96.00 mit vier Posten aus Figma 18 durchspielen: Posten anlegen, zuordnen, einen löschen, speichern (geprüft am 13.12. mit „Review test“ €100.00 und den Posten Paella, Wine, Dessert/Coffee statt „Dinner at Can Paco“)

## 3. Equal-Betrag (Figma 16)

- [x] 3.1 `shareRange(shares)` in `logic/splitAmount.js` ergänzen; prüfen: Test in `logic/__tests__/splitAmount.test.js` (€100.00 auf 3 → min 3333, max 3334; €96.00 auf 4 → 2400/2400)
- [x] 3.2 `SplitExpenseScreen` zeigt oben den Betrag aus `shareRange` („€33.33–€33.34“ bzw. „€24.00“); prüfen: Screen-Test „Uneven cents“ in `__tests__/Expenses.test.js` und bestehender Test „Four people“ grün
- [x] 3.3 Im Android-Emulator €100.00 auf drei Personen gleich teilen und Kopfzeile mit Liste vergleichen

## 4. Keine Knöpfe ohne Funktion

- [x] 4.1 Karte „Scan receipt“ samt Styles aus `screens/AddExpenseScreen.js` entfernen und Header-Kommentar anpassen; `maxLength={60}` am Titel-Feld; prüfen: Test in `__tests__/ReviewFixes.test.js`, dass „Scan receipt“ fehlt und das Titel-Feld `maxLength` 60 hat
- [x] 4.2 Glocke samt Style aus `screens/GroupListScreen.js` entfernen; prüfen: Test in `__tests__/ReviewFixes.test.js`, dass „Notifications“ nicht mehr gefunden wird
- [x] 4.3 Im Gruppen-Header das Icon auf `user-plus` ändern und beiden Icon-Buttons `hitSlop={4}` geben; prüfen: Test „Invite from the group“ in `__tests__/ReviewFixes.test.js` und bestehende Tests in `__tests__/GroupInvites.test.js` grün
- [x] 4.4 `MemberAvatar` schreibt die Initiale groß; prüfen: Test mit Name „anna“ zeigt „A“
- [x] 4.5 Im Android-Emulator Groups, Mallorca Trip und Add expense öffnen: keine Glocke, keine Scan-Karte, Einladen-Button öffnet „Invite people“

## 5. „not found“ und Fehler

- [x] 5.1 `components/NotFoundState.js` mit Header-Kommentar anlegen (Text + „Go back“); prüfen: Komponententest, dass „Go back“ `onBack` aufruft
- [x] 5.2 `SplitExpenseScreen`: Startwerte aus `group?.members ?? []`, bei fehlender Gruppe `NotFoundState`; prüfen: Test „Split for a missing group“ rendert „Group not found“ ohne Fehler
- [x] 5.3 `AddExpenseScreen`, `GroupDetailScreen`, `ExpenseDetailScreen`, `SplitDoneScreen` und `AllSquareScreen` zeigen statt `return null` den `NotFoundState`; prüfen: Test „Expense deleted elsewhere“ für `ExpenseDetailScreen` grün
- [x] 5.4 `components/ErrorBoundary.js` mit Header-Kommentar anlegen und in `App.js` um die Screens legen; prüfen: Test mit einer Komponente, die beim Rendern einen Fehler wirft, zeigt „Something went wrong“ und „Try again“
- [x] 5.5 Im Android-Emulator eine Ausgabe über ihr Detail löschen: es geht ohne leere Seite und ohne „not found“ zurück zur Gruppe; optional mit einem zweiten Konto dieselbe Ausgabe löschen, während das Detail offen ist, in der Gruppe nach unten ziehen und zurück ins Detail: „Expense not found“ mit „Go back“

## 6. Abschluss

- [x] 6.1 `npm test` komplett grün und `openspec validate fix-review-findings` ohne Fehler
- [x] 6.2 `DATEIUEBERSICHT.md` um `NotFoundState`, `ErrorBoundary`, `shareRange`, die Textfarben und `ReviewFixes.test.js` ergänzen; prüfen: alle neuen Dateien stehen in der Übersicht

## Workflow follow-up

- Stats-Tab, Activity und All expenses vor dem Final Release bauen oder ausblenden (Lehrer-Feedback).
- Change archivieren, wenn alle Tasks erledigt sind und der Emulator-Test passt.
