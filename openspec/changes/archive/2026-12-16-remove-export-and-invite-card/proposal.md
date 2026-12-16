# Proposal: remove-export-and-invite-card

## Why
Feedback nach dem eigenen Test am 16.12.:
- Der Export (erst CSV, dann PDF) wird nicht gebraucht. Er bringt drei native Bibliotheken und einen
  neuen Android-Build mit, ohne dass er zur Kernidee der App gehört.
- Die Karte „Invite people“ auf „New group“ legt die Gruppe sofort an. Wer danach mit „X“ zurück
  will, um noch etwas zu ändern, kann das nicht mehr: Die Gruppe existiert schon.
- In den Gruppeneinstellungen sehen Mitglieder ohne Admin-Rolle den Namen, können ihn aber nicht
  ändern. Das ist gewollt (nur der Admin darf das), wird aber nirgends erklärt.

## What Changes
- **Export entfernt:** „Export expenses“ im Profil und „Export as PDF“ in den Gruppeneinstellungen
  fallen weg, ebenso `logic/pdfReport.js`, `services/exportPdf.js` und die Bibliotheken
  `expo-print`, `expo-sharing` und `expo-file-system`.
- **Karte entfernt:** „New group“ zeigt keine Karte „Invite people“ mehr. Eingeladen wird wie bisher
  in der Gruppe über das Personen-Symbol oder in den Gruppeneinstellungen.
- **Hinweis:** Mitglieder ohne Admin-Rolle sehen in den Gruppeneinstellungen
  „Only the admin can change the name, icon and currency.“

Figma-Screens: 03 New group, 05 Group settings, 22 Profile.

## Impact
- Code: `screens/NewGroupScreen.js`, `screens/GroupSettingsScreen.js`, `screens/ProfileScreen.js`,
  `jest.setup.js`; gelöscht: `logic/pdfReport.js`, `services/exportPdf.js`,
  `services/__mocks__/exportPdf.js`, `logic/__tests__/pdfReport.test.js`.
- `package.json`: drei Expo-Module weniger. Die schon installierte App läuft weiter, weil der
  JavaScript-Code die Module nicht mehr lädt; ein neuer Build ist nicht nötig.
- Doku: README, RESOURCES.md, DATEIUEBERSICHT.md.
