# Proposal: scan-qr-and-polish

## Why
Feedback nach dem Test am 17.12.:
- Invite people zeigt einen QR-Code mit „Scan to join“, aber die App kann ihn nirgends scannen.
  Beitreten geht nur, indem man den Code abtippt.
- Der Welcome-Screen zeigt noch das alte Platzhalter-Logo (Beleg-Symbol) statt des neuen App-Icons.
- Bei 6 Personen in einer Gruppe überlappen auf der Gruppenkarte die Avatare und „6 people“ mit
  dem Saldo („you owe“ / „you get back“).

## What Changes
- **QR-Code scannen:** „Join group“ bekommt den Knopf „Scan QR code“. Er öffnet die Kamera
  (`expo-camera`, `CameraView` mit `barcodeScannerSettings`). Ein gültiger Code aus dem QR-Code wird
  ins Feld übernommen, danach erscheint wie beim Tippen die Vorschau. Andere QR-Codes zeigen
  „This QR code is not a SettlUp join code.“
- **Logo:** Der Welcome-Screen zeigt das App-Icon (`assets/icon.png`).
- **Gruppenkarte:** höchstens 4 Avatare, „6 people“ wird bei Platzmangel gekürzt, der Saldo rechts
  behält immer seinen Platz.

Figma-Screens: 01 Welcome, 02 Groups, 04 Invite people, 05 Join group.
Feature: Gruppen beitreten (Muss), Gruppenliste (Muss).

## Impact
- Neue native Bibliothek `expo-camera` → die App muss neu gebaut werden (`npx expo run:android`).
  Kamera-Berechtigung kommt über das Modul, Mikrofon bleibt aus (`recordAudioAndroid: false`).
- Code: `screens/JoinGroupScreen.js`, neue Komponente `components/QrScanner.js`,
  `logic/inviteCode.js` (`codeFromQr`), `screens/WelcomeScreen.js`, `components/GroupCard.js`,
  `app.json`, `jest.setup.js`.
- Doku: README, RESOURCES.md, DATEIUEBERSICHT.md.
