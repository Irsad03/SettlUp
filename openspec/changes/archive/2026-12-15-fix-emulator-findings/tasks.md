# Tasks

## 1. Belegfoto
- [x] 1.1 `setReceipt` setzt `receiptVersion`, `ReceiptViewer`/`useReceiptUrl` laden bei neuer Version neu
- [x] 1.2 Test „Replacing under the same path shows the new photo right away“

## 2. Zahlung löschen
- [x] 2.1 Migration `delete_settlement` (nur Beteiligte, Mitglied der Gruppe), in Supabase ausgeführt (15.12.)
- [x] 2.2 `settlementService.deleteSettlement` + Mock, Store-Aktion `deleteSettlement`
- [x] 2.3 Activity: Zahlung antippen → „Delete payment?“ → löschen; Szenario-Tests

## 3. Farben, Tage, Namen
- [x] 3.1 `#5B5BD6` aus der Palette, Tests anpassen
- [x] 3.2 `allSquareSummary` zählt beide Enden mit, Tests anpassen
- [x] 3.3 Gleiche Namen bekommen eine Nummer (`groupsFromRows`), Test

## 4. Abschluss
- [x] 4.1 `npm test` grün, `openspec validate --all --strict`
- [x] 4.2 Im Android-Emulator geprüft (15.12.: Zahlung gelöscht, Farben, „Emanuel 2“; dazu Beitreten mit Code, Rechte als Mitglied, Mitglied entfernen, Abmelden mit test2), danach archiviert
