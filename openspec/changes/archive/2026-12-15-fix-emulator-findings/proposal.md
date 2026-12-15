# Proposal: fix-emulator-findings

## Why
Beim Durchtesten im Emulator am 15.12. sind fünf Stellen aufgefallen, die bei der Präsentation am
17.12. stören oder Nutzer festsitzen lassen:
- Ein ersetztes Belegfoto erscheint erst, wenn man die Ausgabe neu öffnet.
- Eine als bezahlt markierte Zahlung lässt sich nur 5 Sekunden lang zurücknehmen. Wer sich vertippt,
  hat danach falsche Salden und keinen Weg zurück.
- Im Pie-Split sind die Stücke von „You“ und manchen Mitgliedern fast gleich lila.
- „All square!“ zählt die Tage anders als der Stats-Tab (6 statt 7 für dieselbe Gruppe).
- Zwei verschiedene Personen mit demselben Namen (z. B. zweimal „Emanuel“) sind nicht unterscheidbar.

## What Changes
- **Belegfoto ersetzen:** Nach dem Speichern zeigt die Detailansicht sofort das neue Foto, auch wenn
  der Speicherpfad gleich bleibt.
- **Zahlung löschen:** Im Tab „Activity“ lässt sich eine Zahlung antippen, an der man beteiligt ist
  (zahlt, empfängt oder eingetragen hat). Nach „Delete payment?“ wird sie entfernt und die Salden
  stimmen wieder. Neue Supabase-Funktion `delete_settlement`. Das „Undo“ der ersten 5 Sekunden bleibt.
- **Farben:** Die Mitgliederfarbe `#5B5BD6` fällt weg, weil sie der eigenen Farbe `#4F46E5` zu
  ähnlich ist. Avatare und Pie-Stücke sind dadurch unterscheidbar.
- **Tage:** „All square!“ zählt wie der Stats-Tab beide Enden mit (erster Ausgabentag bis heute).
- **Gleiche Namen:** Haben zwei verschiedene Personen denselben Namen, bekommt die zweite eine Nummer
  („Emanuel 2“). Die angemeldete Person behält ihren Namen.

Figma-Screens: 07 Expense detail, 09 All square, 17 Split – Pie, 20 Activity.
Features aus der Feature-Liste: Verbesserungen an 4 Settle up (Must), 8 ungleiche Aufteilung (Should)
und Belegfoto; keine neuen Features.
