# Proposal: fix-former-members

## Why
Beim Test am 19.12. im Emulator aufgefallen: Verlässt jemand die Gruppe, machen alte Ausgaben mit
dieser Person Probleme.
- Im Detail fehlt ihr Anteil, die Summe der Anteile stimmt nicht mehr mit dem Betrag überein.
- Bearbeiten teilt die Ausgabe ohne sie neu auf. Obwohl alles beglichen war, schuldet die Gruppe
  ihr plötzlich Geld. Bei „Pie“ lehnt der Server das Speichern ab.

## What Changes
- Das Detail zeigt die Anteile aller Beteiligten, auch von ehemaligen Mitgliedern.
- Solche Ausgaben lassen sich nicht mehr bearbeiten oder löschen. Ein Hinweis nennt den Grund.
  Tritt die Person wieder bei, geht beides wieder.

Figma-Screen: 07 Expense detail. Features: Ausgaben (Muss), Gruppe verwalten.

## Impact
- Code: `screens/ExpenseDetailScreen.js`, `logic/splitSummary.js` (`formerParticipants`).
- Keine Änderung an der Datenbank.
- Doku: README, DATEIUEBERSICHT.md.
