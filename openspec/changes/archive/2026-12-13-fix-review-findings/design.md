# Design: fix-review-findings

## Context
Viele kleine Korrekturen, verteilt über Theme, Komponenten und sechs Screens. Grundlage sind das
Lehrer-Feedback zur Vorabgabe und das Code-Review vom 9.12. Einige Review-Punkte sind schon erledigt
(globale `currentUser`/`people`, Rollback beim Speichern, fest eingetragenes Test-Passwort) und kommen
hier nicht vor. Die Datenbank prüft seit add-expense-storage selbst, dass die Anteile den Betrag
ergeben; kaputte Ausgaben kommen also nicht mehr aus Supabase.

## Goals / Non-Goals

**Goals:**
- Alles aus den Specs umsetzen, ohne neue Bibliotheken und ohne Änderungen an Supabase.
- Bestehende Tests bleiben grün; neue Tests für jede geänderte Verhaltensregel.

**Non-Goals:**
- Stats-Tab, Activity und All expenses (bleiben vorerst Platzhalter, siehe proposal.md).
- Aufräumpunkte aus dem Review ohne Wirkung für Nutzer: feste Farbwerte in Styles (P3-1),
  `React.memo` (P3-3), Formatierung nach Sprache (P3-6), `expo-font`/`expo-asset` (P3-7), JSDoc (P3-8),
  ESLint/Prettier (P2-1).
- `textSecondary` bleibt unverändert (4,76:1 auf Weiß, nur auf dem grauen Hintergrund knapp darunter).

## Decisions

### Farben für Text getrennt von Farben für Flächen
`theme/colors.js` bekommt drei Text-Varianten: `positiveText: '#047857'` (5,5:1 auf Weiß),
`negativeText: '#B91C1C'` (6,5:1) und `textSubtle: '#5F6F86'` (5,1:1 auf Weiß, 4,7:1 auf
`#F5F6FA`). `amountColor()` gibt die Text-Varianten zurück, weil es nur für Text verwendet wird.
Text, der heute `colors.textMuted`, `colors.positive` oder `colors.negative` nutzt, wechselt auf die
Text-Variante; Icons, Fortschrittsbalken, Rahmen und Platzhaltertext in Eingabefeldern behalten die
hellen Farben.
*Alternative:* die bestehenden Tokens direkt abdunkeln. Verworfen, weil dann auch Icons, Flächen und
der Pie-Chart dunkler würden und das Figma-Design sich sichtbar ändert.

### Spanne statt gerundetem Durchschnitt bei Equal
Neue reine Funktion `shareRange(shares)` in `logic/splitAmount.js` gibt `{ min, max }` der Anteile
zurück. Der Screen zeigt `formatMoney(min)`, bei `min !== max` als „€33.33–€33.34“. So kommt der
Wert oben aus denselben Anteilen wie die Liste und kann nicht mehr abweichen.
*Alternative:* „≈ €33.33“. Verworfen, weil es den Unterschied versteckt, statt ihn zu zeigen.

### Items-Ansicht
- `canAdd = newName.trim() !== '' && parseAmount(newAmount) > 0`; der Häkchen-Button bekommt
  `disabled={!canAdd}`, `accessibilityState={{ disabled }}` und einen ausgegrauten Stil.
- Der Mülleimer wandert als eigener `Pressable` (mit `hitSlop`) ans Ende der ausgewählten Zeile.
  Er ist in die Zeile verschachtelt; ein Tippen darauf löscht nur und wählt nicht neu aus.
- Die Auswahl wird abgeleitet: `selected = items.find((i) => i.id === selectedId) ?? null`. Damit ist
  auch Review-Punkt P2-5 erledigt; `selectedId` darf auf einen gelöschten Posten zeigen, ohne dass
  etwas kaputtgeht.
- Hinweistext: keine Posten → „ADD AN ITEM FIRST“, keine Auswahl → „TAP AN ITEM ABOVE“, sonst
  `ASSIGN "<NAME>"`. Ohne Auswahl bekommen die Personen `opacity: 0.4`.

### „not found“ als gemeinsame Komponente
`components/NotFoundState.js` mit `message` und `onBack` (Safe Area, Icon, Text, `PrimaryButton`
„Go back“). Die sechs Screens mit `return null` nutzen sie. In `SplitExpenseScreen` werden die
`useState`-Startwerte aus `const members = group?.members ?? []` gebildet, damit die Hooks vor der
Prüfung nicht mehr auf `group.members` zugreifen.

### Error Boundary
`components/ErrorBoundary.js` als Klassenkomponente (Hooks können keine Render-Fehler fangen). Sie
umschließt in `App.js` den Inhalt innerhalb der Provider, zeigt „Something went wrong“ und setzt bei
„Try again“ den Fehlerzustand zurück, wodurch die Screens neu gerendert werden.

### Kleinkram
- Glocke und Scan-Karte samt ihren Styles löschen, nicht nur ausblenden.
- Gruppen-Header: Icon `more-horizontal` → `user-plus`; beide Icon-Buttons dort bekommen `hitSlop={4}`.
- `MemberAvatar`: `name.charAt(0).toUpperCase()`.
- Titel-Feld in `AddExpenseScreen`: `maxLength={60}`.

## Risks / Trade-offs
- [Tests suchen nach alten Texten oder Farben] → betroffene Tests im selben Task anpassen; `npm test`
  vor jedem Haken.
- [Dunklere Farben weichen leicht von Figma ab] → nur Text ist betroffen; im Emulator mit Figma 02,
  06 und 18 vergleichen.
- [Error Boundary versteckt Fehler beim Entwickeln] → im Dev-Build zeigt React Native den Fehler
  trotzdem in der Konsole; die Boundary ändert daran nichts.
