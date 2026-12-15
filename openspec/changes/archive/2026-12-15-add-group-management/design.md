# Design: add-group-management

## Context
`groups` und `group_members` (role admin/member, status pending/active) haben RLS; Schreiben geht
bisher nur über die Funktionen `create_group` und `join_group`. `groupRows.js` übernimmt nur aktive
Mitglieder in `members`, liest aber die Namen aller Zeilen in `people`. `is_group_member` verlangt
`status = 'active'`. Ausgaben und Zahlungen hängen mit `on delete cascade` an der Gruppe.

## Goals / Non-Goals
- Ziel: Feature 1 vollständig, ohne dass Salden kaputtgehen.
- Kein Ziel: Rollen frei vergeben, Verlauf von Austritten.

## Decisions

### Austritt als Status statt Zeile löschen
`group_members.status` bekommt den Wert `'left'`. Die Zeile bleibt, damit `shares_group_with` und
`groupsFromRows` den Namen in alten Ausgaben weiter liefern. Wer `'left'` ist, gilt nicht als
Mitglied (sieht die Gruppe nicht, kann keine Ausgaben anlegen). `join_group` setzt den Status schon
heute per `on conflict … set status = 'active'` zurück, dadurch klappt der Wiedereintritt.

### Nur mit Saldo 0
Würde jemand mit offenem Saldo verschwinden, stimmen die Salden der anderen nicht mehr. Deshalb
prüfen `remove_member` und `leave_group` in der Datenbank den Saldo (bezahlte Ausgaben minus Anteile,
plus/minus Zahlungen) und brechen sonst mit „Settle up first“ ab. Die App prüft dasselbe vorher mit
den schon geladenen Salden (`logic/groupSettings.js`), damit der Knopf gar nicht erst aktiv ist.

### Funktionen statt direkter Rechte
Alle vier Aktionen sind `security definer`-Funktionen wie `create_group`:
- `update_group(p_group_id, p_name, p_icon, p_currency)`: nur Admin; Währungswechsel nur ohne Ausgaben.
- `remove_member(p_group_id, p_user_id)`: nur Admin, nicht sich selbst, Saldo 0.
- `leave_group(p_group_id)`: Saldo 0; letzter Admin → ältestes aktives Mitglied wird Admin;
  letzte Person → Gruppe wird gelöscht.
- `delete_group(p_group_id)`: nur Admin; Cascade löscht Mitglieder, Ausgaben, Zahlungen, Einladungen.
Die Tabellen bekommen weiterhin keine Schreibrechte für `authenticated`.

### Screen
`GroupSettingsScreen` liegt im `GroupsStack` (normaler Push, kein Modal). Rückfragen über `Alert.alert`
wie beim Löschen einer Ausgabe. Nach „Leave“ oder „Delete“ geht es zurück zur Gruppenliste
(`navigation.popToTop()`), der Store lädt die Gruppen neu.

### `logic/groupSettings.js`
- `canEdit(group, userId)` → Admin?
- `canChangeCurrency(group)` → keine Ausgaben.
- `memberRemoval(group, balances, userId, memberId)` → `{ allowed, reason }`.
- `canLeave(balances, userId)` → `{ allowed, reason }`.

## Risks / Trade-offs
- Löschen ist endgültig für alle; die Rückfrage nennt das ausdrücklich.
- Saldo-Berechnung gibt es dann zweimal (JS und SQL). Die SQL-Prüfung ist die maßgebliche; Tests
  decken die JS-Seite ab, die SQL-Seite wird im Emulator mit zwei Konten geprüft.
