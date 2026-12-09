# Design: add-groups

## Tabellen (Datenmodell aus dem Umsetzungsplan)
- `groups`: `id`, `name`, `icon`, `currency`, `created_by`, `created_at`.
- `group_members`: `group_id`, `user_id`, `role` (`admin`/`member`), `status` (`pending`/`active`),
  `joined_at`. `pending` braucht erst add-group-invites (Figma 05 „waiting for approval“).
- Anlegen über die Funktion `create_group(name, icon, currency)`: legt Gruppe und Admin-Mitgliedschaft
  in einem Schritt an, damit es keine Gruppe ohne Mitglied gibt.

## Row Level Security
- Hilfsfunktion `is_group_member(group_id)` (security definer), damit die Policy auf `group_members`
  nicht sich selbst abfragt (sonst Endlosschleife).
- `groups` und `group_members`: lesen nur als aktives Mitglied. Schreiben nur über `create_group`.
- `profiles`: zusätzlich lesbar für Leute aus gemeinsamen Gruppen (`shares_group_with`).
- Ergänzung aus externen Quellen: Muster aus supabase.com/docs/guides/database/postgres/row-level-security.

## App
- `services/groupService.js`: `fetchGroups()` (eine Abfrage mit eingebetteten Mitgliedern und
  Profilen) und `createGroup()`. Liefert Gruppen im bisherigen Format (`members: [userId]`) plus
  eine Personen-Tabelle `people[userId] = { name, color }`. So bleiben alle Ausgaben-Screens gleich.
- Der ExpenseStore bekommt `people`, `currentUser`, `loading`, `reloadGroups` und `createGroup`.
  Beim Neuladen behält er die Ausgaben, die schon im Speicher sind.
- Avatar-Farben: die angemeldete Person in Primärfarbe, die anderen der Reihe nach aus der Palette
  von Figma 02 (`logic/memberColors.js`).
- Icons aus MaterialCommunityIcons (`theme/groupIcons.js`), Farben aus Figma 02/03.
- In Tests liefert `services/__mocks__/groupService.js` die Beispielgruppen aus Figma 02.
