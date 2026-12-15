# Proposal: add-activity

## Why
Der Tab „Activity“ zeigt nur einen Platzhalter. Wer wissen will, was sich seit dem letzten Öffnen
in den eigenen Gruppen getan hat (neue Ausgabe, jemand hat bezahlt, jemand ist beigetreten), muss
jede Gruppe einzeln durchsuchen. Figma 20 zeigt dafür einen gemeinsamen Verlauf über alle Gruppen.
Alle nötigen Zeitstempel liegen schon in Supabase: `expenses.created_at/created_by`,
`settlements.created_at/created_by`, `group_members.joined_at`.

## What Changes
- **Activity** (Figma 20) im Tab „Activity“ statt des Platzhalters:
  - Dunkler Kopf „Activity“ mit Untertitel „Everything that happened in your groups“.
  - Filter-Chips **All**, **Expenses**, **Payments**, **Members**.
  - Liste nach Tagen („Today“, „Yesterday“, „12 Jun“), neueste zuerst. Jede Zeile hat Avatar,
    einen Satz und „Gruppe · Uhrzeit“, rechts Betrag und Wort:
    - Ausgabe: „Anna added Dinner at Can Paco“, rechts „−€24.00 you owe“ bzw.
      „+€43.80 you lent“, ohne eigenen Anteil nur der Betrag der Ausgabe.
    - Zahlung: „Lisa paid you €64.20“ mit „+€64.20 received“, „You paid Anna €10.00“ mit
      „−€10.00 sent“; Zahlungen zwischen anderen ohne Vorzeichen.
    - Mitglied: „Jonas joined WG Dornbirn“, für den Ersteller „You created WG Dornbirn“.
  - Antippen einer Ausgabe öffnet deren Detailseite (wie in All expenses).
  - Leer: „Nothing happened yet“. Nach unten ziehen lädt neu.

Bewusste Abweichungen von Figma:
- „Max settled up with you · €0.00 settled“ gibt es nicht als eigene Zeile. Jede Zahlung ist
  eine Zeile „… paid …“ mit echtem Betrag; €0.00 ergibt keinen Sinn.
- Ausgaben, die geändert oder gelöscht wurden, erscheinen nicht als eigener Eintrag: dafür gibt es
  keinen Verlauf in der Datenbank. Gelöschte Ausgaben verschwinden aus der Liste.
- Zurückgenommene Zahlungen („Undo“) sind gelöscht und erscheinen ebenfalls nicht.

Nicht in diesem Change: Push-Benachrichtigungen, „ungelesen“-Markierung, Live-Aktualisierung.

Figma-Screens: 20 Activity. Feature aus der Feature-Liste (Konzept Abschnitt 3): Activity feed.

## Capabilities

### New Capabilities
- `activity`: gemeinsamer Verlauf von Ausgaben, Zahlungen und Beitritten aller eigenen Gruppen.

### Modified Capabilities
- keine.

## Impact
Braucht add-expense-storage, add-balances-screen (Zahlungen) und add-group-invites (Beitritte),
alle archiviert.

- Neu: `logic/activityFeed.js` (ohne UI, mit Tests), `components/ActivityRow.js`.
- Geändert: `screens/ActivityScreen.js` (Platzhalter ersetzt), `App.js` (Stack für Activity mit
  Ausgaben-Detail), `logic/groupRows.js` (Beitrittszeit pro Mitglied), `store/mockData.js`
  (Zeitstempel für Tests), `DATEIUEBERSICHT.md`.
- Keine Migration, keine neuen Bibliotheken, keine neuen Abfragen.
