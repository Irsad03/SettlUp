# Design: add-receipt-photos

## Context
Ausgaben liegen in `public.expenses` (RLS über `is_group_member`). Supabase Storage ist im Projekt
noch nicht benutzt (kein Bucket). Add expense hat zwei Schritte: `AddExpenseScreen` → `SplitExpenseScreen`,
gespeichert wird im zweiten Schritt über `saveExpense`. Expo SDK 58: `expo-image-picker ~58.0.10`
mit `launchCameraAsync`, `launchImageLibraryAsync`, `requestCameraPermissionsAsync`; Ergebnis
`{ canceled, assets: [{ uri, mimeType, width, height, fileSize }] }`.

## Goals / Non-Goals
- Ziel: ein Foto pro Ausgabe, für alle Mitglieder sichtbar, nur für Mitglieder abrufbar.
- Kein Ziel: OCR, mehrere Fotos, Offline-Warteschlange.

## Decisions

### Speicherort
Privater Bucket `receipts`, Pfad `<group_id>/<expense_id>.jpg`. Neue Spalte
`expenses.receipt_path text` (null = kein Foto). Storage-Regeln auf `storage.objects` für den Bucket:
lesen, anlegen, ersetzen und löschen nur, wenn `is_group_member((storage.foldername(name))[1]::uuid)`.
Anzeigen über `createSignedUrl(path, 3600)`, nicht über öffentliche Links.

### Aufnehmen
`launchCameraAsync` bzw. `launchImageLibraryAsync` mit `mediaTypes: ['images']`, `quality: 0.5`,
ohne Zuschneiden. Kamera fragt vorher nach der Berechtigung; abgelehnt → Hinweis
„Allow camera access in the settings to take a photo.“ Die Galerie nutzt den System-Picker und
braucht auf Android keine Berechtigung. Config-Plugin: `cameraPermission` mit eigenem Text,
`microphonePermission: false` (keine Videos).

### Hochladen
Erst die Ausgabe speichern (sie braucht ihre `id` für den Pfad), dann
`fetch(uri).arrayBuffer()` und `storage.from('receipts').upload(path, data, { contentType: 'image/jpeg', upsert: true })`,
danach `receipt_path` setzen. Fehler beim Upload brechen das Speichern der Ausgabe nicht ab.
Beim Entfernen oder Löschen der Ausgabe: `storage.remove([path])`.

### Komponenten
- `ReceiptPicker`: Zeile „Add receipt photo“ bzw. Vorschaubild mit „Remove“; Auswahl über `Alert.alert`.
- `ReceiptViewer`: Vorschaubild im Detail, Antippen öffnet ein `Modal` mit dem Foto im Vollbild und „Close“.

### Tests
`expo-image-picker` und `receiptService` werden in Jest gemockt (`services/__mocks__/receiptService.js`,
Jest-Mock für `expo-image-picker`). Geprüft werden Anzeige, Entfernen, Übergabe beim Speichern und
die Fehlermeldung.

## Risks / Trade-offs
- Neue native Bibliothek → alle im Team müssen neu bauen (`npx expo run:android` bzw. Run in Android Studio).
- Free Plan von Supabase: 1 GB Storage. Mit `quality: 0.5` sind Fotos meist unter 500 KB, das reicht.
- Android kann die App beim Kamera-Aufruf beenden; `getPendingResultAsync` fangen wir nicht ab (selten,
  dann einfach nochmal aufnehmen).
