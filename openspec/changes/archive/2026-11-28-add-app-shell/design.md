# Design: add-app-shell

## Context
Folie 05 (Hands On Pt. 2, S. 13 ff.) baut die Navigation mit React Navigation:
`NavigationContainer` und `createNativeStackNavigator`. Folie 04 zeigt dasselbe Muster.

## Goals / Non-Goals

**Goals:**
- Navigationsstruktur, die alle späteren Screens aufnehmen kann
- Aussehen nah an Figma 02/06, damit das Team daran weiterbaut

**Non-Goals:**
- Keine echten Daten, kein Login (add-auth, add-groups)
- Keine Tabs Expenses / Balances / Stats in der Gruppe (add-expenses, add-balances-screen, add-statistics)

## Decisions
- **Navigator-Aufbau:** Root-Stack mit `Main` (Tabs) und `AddExpense` (Modal). Im Tab Groups ein
  eigener Stack `GroupList → GroupDetail`. So bleibt die Tab-Leiste in der Gruppe sichtbar (Figma 06),
  das Modal liegt darüber ohne Tab-Leiste.
- **Nur IDs über Route-Params** (`groupId`), Daten aus dem Store (Folie 05, Plan).
- **Schwebende Tab-Leiste** mit `position: 'absolute'`; Screens halten über `theme/layout.js`
  Abstand nach unten.
- **Icons:** Feather aus `@expo/vector-icons` (MIT), passt zum Linienstil in Figma.
- **Schrift:** vorerst Systemschrift, Figma-Schrift später mit `expo-font`.
- **Statusleiste:** pro Screen beim Fokus gesetzt (`useStatusBarStyle`), hell auf dunklem Kopf.

## Risks / Trade-offs
- Neue native Module: Alle müssen einmal neu bauen. Sonst Fehler „RNSScreens… could not be found“.
- Mock-Daten weichen von späteren Supabase-Daten ab; die Form (Cent, IDs) ist aber schon gleich.
