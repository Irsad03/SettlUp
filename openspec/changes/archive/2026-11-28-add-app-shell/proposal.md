# Proposal: add-app-shell

## Why
Bisher zeigt die App nur einen Platzhalter. Damit alle vier parallel an Screens arbeiten
können, braucht es zuerst das Grundgerüst: Navigation, Farben aus Figma und Beispieldaten.
Navigation ist Basis für alle Features (Konzept Abschnitt 3, PPTX Folie 11).

## What Changes
- Vier Tabs in einer schwebenden Tab-Leiste: Groups, Activity, All expenses, Profile (Figma 02)
- Im Tab Groups: Gruppenliste → Gruppendetail, die Tab-Leiste bleibt sichtbar (Figma 06)
- Schwebender Button „Add expense“ auf der Gruppenseite öffnet ein Modal ohne Tab-Leiste (Figma 06, 11)
- Startseite mit Begrüßung, Gesamtsaldo und Gruppenkarten (Figma 02), Salden berechnet mit `logic/`
- Beträge im Figma-Format: „+€64.20“, „−€12.50“, „€0.00“, grün / rot / grau
- Farben und Typografie aus Figma in `theme/`
- Platzhalter für Activity, All expenses, Profile und den Inhalt von Add expense
- Beispieldaten in `store/mockData.js`, bis Supabase angebunden ist

Figma-Screens: 02 Groups (Tab-Leiste, Startseite), 06 Group – Expenses (Kopf, FAB),
11 Add expense – Amount (nur als leeres Modal).

## Capabilities

### New Capabilities
- `app-shell`: Navigation zwischen Tabs, Gruppen und Modals sowie die Darstellung von Beträgen

### Modified Capabilities
- keine

## Impact
Neue Abhängigkeiten mit nativem Code: `@react-navigation/*`, `react-native-screens`,
`react-native-safe-area-context`, `@expo/vector-icons`, `expo-font`, `expo-asset`.
**Die App muss deshalb in Android Studio neu gebaut werden** (▶ Run), danach reicht wieder `npm start`.
Neue Ordnerinhalte: `screens/`, `components/`, `theme/`, `store/`.
Dev-Abhängigkeit `@testing-library/react-native` für Navigationstests.
