# Tasks

## 1. QR-Code scannen
- [x] 1.1 `npx expo install expo-camera`, Plugin in `app.json` (ohne Mikrofon)
- [x] 1.2 `codeFromQr` in `logic/inviteCode.js` mit Tests
- [x] 1.3 Komponente `QrScanner` (Kamera-Erlaubnis, liest nur einmal)
- [x] 1.4 Knopf „Scan QR code“ in Join group, Szenario-Tests mit Kamera-Mock
- [x] 1.5 App neu bauen und im Emulator prüfen

## 2. Logo
- [x] 2.1 App-Icon auf dem Welcome-Screen

## 3. Gruppenkarte
- [x] 3.1 Höchstens 4 Avatare, Text kürzen statt überlappen, Test mit 6 Personen

## 4. Abschluss
- [x] 4.1 `npm test` grün, `openspec validate --all --strict`, Doku angepasst, archiviert
