# Proposal: add-receipt-photos

## Why
Feature 7 der Feature-Liste (Konzept Abschnitt 3, „Should have“): „Take a photo of the receipt with
the camera or pick one from the gallery and attach it to an expense.“ Der frühere Belegscan mit OCR
wurde entfernt. Ein Foto als Nachweis fehlt aber noch: Bei Streit („Was war auf der Rechnung?“)
soll man den Beleg in der Ausgabe ansehen können. Der Inhalt wird **nicht** gelesen oder gescannt.

## What Changes
- **Add expense** bekommt unter Kategorie/Zahler die Zeile **„Add receipt photo“**. Antippen fragt
  „Take photo“ oder „Choose from gallery“. Danach zeigt die Zeile ein kleines Vorschaubild mit
  „Remove“. Höchstens ein Foto pro Ausgabe, optional.
- Beim Speichern wird das Foto (verkleinert, JPEG) in Supabase Storage hochgeladen und an die
  Ausgabe gehängt. Klappt der Upload nicht, bleibt die Ausgabe gespeichert und die App meldet
  „The receipt photo could not be uploaded.“
- **Expense detail** zeigt das Vorschaubild unter den Anteilen; Antippen öffnet es bildschirmfüllend.
  Alle Mitglieder der Gruppe sehen das Foto.
- **Edit expense**: Foto ersetzen oder entfernen. Wird die Ausgabe gelöscht, wird das Foto mitgelöscht.
- Kein OCR, kein Auslesen von Betrag oder Titel. Die Anforderung „No receipt scan“ bleibt bestehen.

Nicht in diesem Change: mehrere Fotos, PDF-Belege, Zuschneiden, Fotos im Export.

Feature aus der Feature-Liste: 7 „Receipt photos“ (Komponente `ReceiptPicker` aus der Komponentenliste).

## Capabilities

### New Capabilities
- `receipt-photos`: Belegfoto aufnehmen oder auswählen, speichern, anzeigen, ersetzen, löschen.

### Modified Capabilities
- keine (`expenses` mit „No receipt scan“ bleibt unverändert erfüllt).

## Impact
Braucht add-expense-storage.

- Neue Bibliothek: `expo-image-picker` (über `npx expo install`, Config-Plugin in `app.json` mit
  Kamera-Text, Mikrofon aus). Hat nativen Code → `npx expo prebuild --platform android`, neuer
  Development Build, `android/` committen.
- Neu: Migration `supabase/migrations/20261215130000_add_receipt_photos.sql` (Spalte
  `expenses.receipt_path`, privater Bucket `receipts`, Storage-Regeln nur für Gruppenmitglieder),
  `components/ReceiptPicker.js`, `components/ReceiptViewer.js`, `services/receiptService.js`.
- Geändert: `screens/AddExpenseScreen.js`, `screens/SplitExpenseScreen.js` (Speichern mit Upload),
  `screens/ExpenseDetailScreen.js`, `services/expenseService.js`, `store/ExpenseStore.js`,
  `logic/expenseRows.js`, Mocks, Tests, `RESOURCES.md`, `DATEIUEBERSICHT.md`.
