# Tasks

## 1. Datenbank
- [x] 1.1 `supabase/migrations/20261209140000_add_settlements.sql` mit Kommentar-Kopf (Spec-Verweis): Spalte `created_by`, Funktionen `mark_as_paid` und `undo_settlement` (security definer, nur `authenticated`); wiederholbar
- [x] 1.2 Im Supabase-Projekt ausführen; README-Abschnitt „Supabase“ um die Datei ergänzen
- [x] 1.3 In einer Transaktion mit Rollback prüfen: Zahler und Empfänger dürfen eintragen, ein drittes Mitglied und Nichtmitglieder nicht; Betrag 0 und `from = to` werden abgelehnt; Undo nur durch die eintragende Person und nur innerhalb von 5 Minuten
- [x] 1.4 Im Android-Emulator: App startet und lädt die Gruppen wie bisher

## 2. Logik, Service und Store
- [x] 2.1 `logic/settlementRows.js` und `logic/balanceView.js` (Header-Kommentare) mit Tests in `logic/__tests__/` (Mallorca Trip: Balken, „Lisa pays you“, nur Zahler/Empfänger, All-square-Zahlen 3 · €184.55 · 7 days); `npm test` grün
- [x] 2.2 `services/settlementService.js` (Header-Kommentar) mit `fetchSettlements`, `markAsPaid`, `undoSettlement` und den Fehlermeldungen aus der Spec; Mock in `services/__mocks__/`, in `jest.setup.js` einbinden
- [x] 2.3 `store/ExpenseStore.js`: Zahlungen in `reloadGroups` laden, Actions `markAsPaid` und `undoSettlement`; bestehende Tests bleiben grün
- [x] 2.4 Im Android-Emulator: Salden auf „Your groups“ und im Gruppenkopf berücksichtigen die gespeicherten Zahlungen

## 3. Balances (Figma 08)
- [x] 3.1 `components/BalancesTab.js` (Header-Kommentar): Salden mit Balken, „Settle up · N payments“, Karten mit Avataren, „Mark as paid“ nur für Zahler/Empfänger, „All square!“ ohne Schulden, Hinweis „Payment recorded“ mit „Undo“, Fehlermeldung; nach unten ziehen lädt neu
- [x] 3.2 Im `GroupDetailScreen` den Hinweis für „Balances“ durch `BalancesTab` ersetzen
- [x] 3.3 Tests in `__tests__/Balances.test.js` für „Balances of Mallorca Trip“, „Payments count in the balances“, „Three payments for Mallorca Trip“, „Nothing to settle“, „Lisa marks her payment to Emanuel“, „Only payer and receiver see the button“, „Other members see the payment“, „No connection while marking“, „Undo right after marking“; `npm test` grün
- [x] 3.4 Im Android-Emulator: Balances von „Test Group“ mit zwei Konten, „Mark as paid“ und „Undo“ (geprüft am 13.12. in „Paris Trip“ mit Emanuel und Markus auf zwei Emulatoren)

## 4. All square (Figma 09)
- [x] 4.1 `screens/AllSquareScreen.js` (Header-Kommentar): Haken, Konfetti, Text, Avatare mit Haken, drei Kacheln, „Share with the group“, „Back to group“
- [x] 4.2 Modal in `App.js`; öffnet nach der letzten Zahlung
- [x] 4.3 Tests für „Last payment of Mallorca Trip“, „Undo the last payment on All square“ und „Share the result“; `npm test` grün
- [x] 4.4 Im Android-Emulator: letzte Zahlung in „Test Group“ eintragen, All square erscheint, teilen, zurück zur Gruppe (geprüft am 13.12. in „Paris Trip“; Undo auf All square ebenfalls)

## 5. Abschluss
- [x] 5.1 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 5.2 add-settle-up-engine Task 4.3 (Review gegen Figma 08/09) abhaken und archivieren, danach diesen Change archivieren

## Workflow follow-up
- Review im Team gegen Figma 02, 06, 08, 09, danach „Archive the add-balances-screen change“.
