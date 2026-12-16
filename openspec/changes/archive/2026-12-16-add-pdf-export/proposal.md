# Proposal: add-pdf-export

## Why
„Export expenses“ im Profil schickt bisher eine CSV als Text über das Teilen-Menü. CSV ist für
Tabellenprogramme gedacht. Wer nach einer Reise den anderen die Abrechnung schicken will, braucht
etwas, das man direkt lesen kann. Ein PDF passt dafür viel besser.

## What Changes
- **Profil:** „Export expenses“ erzeugt statt der CSV ein PDF „SettlUp expenses“ mit allen Gruppen
  und öffnet das Teilen-Menü mit der Datei (WhatsApp, Mail, Drive, Speichern …).
- **Gruppe:** In den Gruppeneinstellungen gibt es „Export as PDF“ für nur diese Gruppe.
- **Inhalt pro Gruppe:** Name, Zeitraum, Summe und Zahl der Ausgaben; eine Tabelle der Ausgaben
  (Datum, Titel, Kategorie, bezahlt von, Betrag, eigener Anteil); die Salden aller Mitglieder und
  die vorgeschlagenen Zahlungen aus „Settle up“. Oben steht das Erstellungsdatum.
- Die CSV fällt weg.

Figma-Screens: 22 Profile, 05 Group settings (kein eigener Screen für das PDF).
Feature aus der Feature-Liste: PDF-Export (Could).

## Impact
- Neue Bibliotheken: `expo-print` (HTML → PDF, `printToFileAsync`) und `expo-sharing`
  (`shareAsync` mit `application/pdf`), dazu `expo-file-system` für einen lesbaren Dateinamen. Alle drei sind Expo-Module mit nativem Code, deshalb braucht
  die App einen neuen Android-Build. Kein Config-Plugin nötig (nur Senden, nicht Empfangen).
- Code: neu `logic/pdfReport.js` (reine Funktion, HTML), neu `services/exportPdf.js`,
  `screens/ProfileScreen.js`, `screens/GroupSettingsScreen.js`; `expensesCsv` fällt weg.
- Doku: `RESOURCES.md`, README.
