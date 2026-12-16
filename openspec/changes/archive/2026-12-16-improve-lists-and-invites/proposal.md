# Proposal: improve-lists-and-invites

## Why
Feedback nach dem Durchtesten am 16.12.:
- Auf „New group“ zeigt die Karte „Invite people“ nur einen Hinweis („Create the group first …“).
  Ein Knopf, der nichts tut, verwirrt. Außerdem gibt es das dort genannte „⋯“ nicht mehr.
- Wer allein in einer Gruppe ist und eine Ausgabe anlegt, sieht darunter „not involved“. Das ist
  falsch: Man hat bezahlt und trägt alles selbst.
- In „Activity“ und „All expenses“ stehen die Einträge aller Gruppen gemischt. Man sieht die Gruppe
  nur klein in der zweiten Zeile.

## What Changes
- **Create & invite:** Die Karte auf „New group“ legt die Gruppe an und öffnet sofort
  „Invite people“ mit Code und QR-Code. Ohne Namen ist sie gesperrt wie „Create group“.
- **„only you“:** Eine Ausgabe, die man selbst bezahlt hat und ganz selbst trägt, zeigt grau
  „only you“. „not involved“ bleibt für Ausgaben, mit denen man nichts zu tun hat.
- **Nach Gruppen:** „Activity“ und „All expenses“ bekommen oben den Umschalter „By day | By group“.
  „By group“ zeigt pro Gruppe einen Kopf (Icon, Name, Anzahl). Antippen klappt die Gruppe auf und
  zeigt ihre Einträge, neueste zuerst. Am Anfang sind alle Gruppen zu. „By day“ bleibt wie bisher.

Figma-Screens: 03 New group, 04 Invite people, 20 Activity, 21 All expenses.
Features aus der Feature-Liste: Verbesserungen an 2 Gruppen, 3 Ausgaben, 6 Activity/Verlauf.

## Impact
- Code: `screens/NewGroupScreen.js`, `logic/expenseList.js` (`myPart`), `components/ExpenseRow.js`,
  `logic/activityFeed.js`, `logic/allExpenses.js`, `screens/ActivityScreen.js`,
  `screens/AllExpensesScreen.js`, neu `components/GroupSection.js` und `components/ViewToggle.js`.
- Keine neue Bibliothek, keine Datenbankänderung, kein neuer Android-Build nötig.
