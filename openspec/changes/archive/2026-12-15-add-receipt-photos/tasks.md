# Tasks

## 1. Datenbank und Speicher
- [x] 1.1 Migration `20261215130000_add_receipt_photos.sql`: Spalte `receipt_path`, Bucket `receipts`, Storage-Regeln
- [x] 1.2 Migration in Supabase ausführen und Regeln prüfen

## 2. Bibliothek und Build
- [x] 2.1 `npx expo install expo-image-picker`, Config-Plugin in `app.json`
- [x] 2.2 `npx expo prebuild --platform android`, Development Build neu bauen
- [x] 2.3 `RESOURCES.md` ergänzen

## 3. Daten
- [x] 3.1 `services/receiptService.js` (Upload, Signed URL, Löschen) und Mock
- [x] 3.2 `services/expenseService.js`, `store/ExpenseStore.js`, `logic/expenseRows.js`: `receiptPath`

## 4. Anzeige
- [x] 4.1 `components/ReceiptPicker.js` in Add/Edit expense
- [x] 4.2 Speichern mit Upload in `SplitExpenseScreen`, Fehlermeldung
- [x] 4.3 `components/ReceiptViewer.js` im Expense detail
- [x] 4.4 Tests in `__tests__/ReceiptPhotos.test.js` für die Szenarien der Spec; `npm test` grün
- [x] 4.5 Im Android-Emulator: Kamera-Abfrage, Foto mit Kamera, Upload (24 KB JPEG im Bucket), Vorschau und Vollbild im Detail, Löschen entfernt auch die Datei. Galerie, zweites Konto und Ersetzen nur in Jest getestet

## 5. Abschluss
- [x] 5.1 `DATEIUEBERSICHT.md` ergänzen
- [x] 5.2 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 5.3 Archivieren
