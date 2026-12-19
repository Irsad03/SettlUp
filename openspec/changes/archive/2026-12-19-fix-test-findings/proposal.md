# Proposal: fix-test-findings

## Why
Restliche Punkte aus dem Test am 19.12. im Emulator:
- Eine Zahlung mit einem ehemaligen Mitglied lässt sich löschen. Danach hat die Person wieder
  einen Saldo, obwohl alles beglichen war.
- Nach dem Löschen einer Gruppe bleiben ihre Belegfotos im Storage liegen.
- Die Tastatur verdeckt „Create group“.
- „Split done!“: Der Beleg ist oben abgeschnitten. Split „Equal“: „CHF 33.33–CHF 33.34“ bricht um.

## What Changes
- Zahlungen mit ehemaligen Mitgliedern sind gesperrt, ein Hinweis nennt den Grund.
- Beim Löschen der Gruppe (auch wenn die letzte Person geht) werden ihre Belegfotos gelöscht.
  Das passiert vor dem Löschen der Gruppe, weil die Policy nur Mitglieder löschen lässt.
- „Create group“ rutscht über die Tastatur.
- Abstand über dem Beleg, der Betrag pro Person bleibt in einer Zeile.

Figma-Screens: 03 New group, 16 Split equal, 19 Split done, 20 Activity.

## Impact
- Code: `screens/ActivityScreen.js`, `logic/activityFeed.js`, `services/receiptService.js`,
  `store/ExpenseStore.js`, `screens/GroupSettingsScreen.js`, `screens/NewGroupScreen.js`,
  `screens/SplitDoneScreen.js`, `screens/SplitExpenseScreen.js`.
- Keine Änderung an der Datenbank.
