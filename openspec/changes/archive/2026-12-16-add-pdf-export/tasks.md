# Tasks

## 1. Bibliotheken
- [x] 1.1 `npx expo install expo-print expo-sharing expo-file-system` (SDK 58: ~58.0.9 / ~58.0.24 / ~58.0.18), ohne Config-Plugin

## 2. PDF
- [x] 2.1 `logic/pdfReport.js`: HTML für eine oder mehrere Gruppen, Texte escapen, mit Tests
- [x] 2.2 `services/exportPdf.js`: `printToFileAsync`, Umbenennen mit `expo-file-system` (`File`, `Paths.cache`), `shareAsync`; Jest-Mock
- [x] 2.3 Profil: „Export expenses“ → PDF, CSV entfernen
- [x] 2.4 Gruppeneinstellungen: „Export as PDF“
- [x] 2.5 Szenario-Tests

## 3. Abschluss
- [x] 3.1 `npm test` grün, `openspec validate --all --strict`
- [x] 3.2 `RESOURCES.md` und README ergänzt
- [x] 3.3 Neuer Android-Build (`expo run:android`), im Emulator geprüft (16.12.: PDF aller Gruppen, 2 Seiten, und „SettlUp Road Trip.pdf“ im Teilen-Menü; einmal hing der erste Druck direkt nach der Installation, deshalb Zeitgrenze von 30 s), archiviert
