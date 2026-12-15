# Proposal: add-group-management

## Why
Feature 1 der Feature-Liste (Konzept Abschnitt 3, „Must have“) lautet „Create and manage groups:
… give it a name and add or remove members“. Bisher kann man eine Gruppe nur anlegen und Leute per
Code einladen. Name, Icon und Währung lassen sich danach nicht mehr ändern, niemand kann eine Gruppe
verlassen, ein Admin kann kein Mitglied entfernen und keine Gruppe löschen. Testgruppen bleiben
so für immer in der Liste.

## What Changes
- Neuer Knopf **Zahnrad** im Kopf der Gruppe (neben „Invite people“) öffnet **Group settings**:
  - **Name und Icon** ändern (nur Admin), gleiche Auswahl wie in New group, 1–40 Zeichen.
  - **Währung** ändern (nur Admin) und nur, solange die Gruppe keine Ausgaben hat. Sonst steht dort
    „Currency can't change once expenses exist“.
  - **Members**: Liste mit Avatar, Name, „Admin“ und Saldo. Der Admin kann ein anderes Mitglied
    **entfernen**, wenn dessen Saldo 0 ist (Rückfrage „Remove Lisa?“). Ist der Saldo nicht 0, steht
    dort „Settle up first“.
  - **Invite people** als Zeile (gleiches Ziel wie der bestehende Knopf).
  - **Leave group** (alle): nur mit Saldo 0, Rückfrage. Verlässt der letzte Admin die Gruppe, wird
    das am längsten dabei seiende Mitglied Admin. Verlässt die letzte Person die Gruppe, wird sie
    gelöscht.
  - **Delete group** (nur Admin, roter Text): Rückfrage „Delete Mallorca Trip? All expenses and
    payments are deleted for everyone.“, danach ist die Gruppe für alle weg.
- Entfernte und ausgetretene Personen bleiben in alten Ausgaben mit ihrem Namen sichtbar; die
  Gruppe sehen sie nicht mehr. Über den Join-Code können sie wieder beitreten.

Nicht in diesem Change: Admin-Rolle von Hand weitergeben, Einträge „X left the group“ im Activity-Tab,
Gruppe archivieren statt löschen.

Feature aus der Feature-Liste: 1 „Create and manage groups“.

## Capabilities

### New Capabilities
- `group-management`: Gruppe bearbeiten, Mitglieder entfernen, Gruppe verlassen und löschen.

### Modified Capabilities
- keine (`groups` und `group-invites` bleiben unverändert erfüllt).

## Impact
Braucht add-groups, add-group-invites, add-expense-storage und die Settlements-Tabelle.

- Neu: Migration `supabase/migrations/20261215120000_add_group_management.sql` (Status „left“,
  Funktionen `update_group`, `remove_member`, `leave_group`, `delete_group`),
  `screens/GroupSettingsScreen.js`, `logic/groupSettings.js` (wer darf was, ohne UI, mit Tests).
- Geändert: `services/groupService.js`, `store/ExpenseStore.js`, `screens/GroupDetailScreen.js`
  (Zahnrad), `App.js`, Mocks, Tests, `DATEIUEBERSICHT.md`.
- Keine neuen Bibliotheken, kein neuer Development Build.
