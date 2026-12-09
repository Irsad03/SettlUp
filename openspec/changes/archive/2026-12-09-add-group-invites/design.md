# Design: add-group-invites

## Context
Motivation und Umfang: siehe proposal.md. In Supabase gibt es `groups` (id, name, icon, currency,
created_by, created_at) und `group_members` (group_id, user_id, role admin/member, status
pending/active, joined_at). Lesen ist per RLS auf aktive Mitglieder beschränkt
(`is_group_member`), geschrieben wird nur über die Funktion `create_group` (security definer).
Nichtmitglieder sehen also keine einzige Zeile einer fremden Gruppe – für die Vorschau beim
Beitreten braucht es deshalb eine eigene Funktion. In der App öffnet `GroupListScreen`
„Join with code“ und `NewGroupScreen` „Invite people“ bisher nur einen Hinweis; der Knopf „⋯“ in
`GroupDetailScreen` tut noch nichts.

## Goals / Non-Goals

**Goals:**
- Join-Code anzeigen, teilen, kopieren und (Admin) erneuern; mit Code sofort beitreten.
- Alles Schreiben in `group_members` bleibt in Funktionen auf dem Server, nicht in der App.
- Der Join-Code ist nur für Mitglieder lesbar; Fremde erfahren über eine Gruppe nur das, was
  „You are joining“ zeigt, und das nur mit gültigem Code.

**Non-Goals:**
- Bestätigen durch den Admin (`pending`, „Approve new members“, „Accept“) – im Team gestrichen.
- QR-Code scannen, Deep Links („Share link“ mit App-Link).
- Mitglieder entfernen, Gruppe verlassen, Rollen ändern.

## Decisions

### 1. Code als zwei Spalten in `groups`
- `invite_code text unique` und `invite_expires_at timestamptz`. Eine Gruppe hat genau einen
  gültigen Code; eine eigene Tabelle `group_invites` brächte erst bei mehreren Codes pro Gruppe
  etwas.
- Zeichen: `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (32 Zeichen, ohne 0, O, 1, I – leicht zu verwechseln), 8 Stellen
  → 32⁸ ≈ 1,1 · 10¹² Möglichkeiten, Raten ist nicht praktikabel. Erzeugt mit `gen_random_bytes` auf dem
  Server; bei der seltenen Kollision wird neu gezogen.
- Gespeichert ohne Bindestrich; angezeigt als „7K4P – 2MXQ“, geteilt als „7K4P-2MXQ“.

### 2. Vier Funktionen (security definer, `search_path = ''`), wie `create_group`
- `get_invite_code(p_group_id)`: nur für aktive Mitglieder. Fehlt der Code oder ist er abgelaufen,
  wird ein neuer erzeugt (7 Tage). Gibt `{ code, expires_at, is_admin }` zurück.
- `reset_invite_code(p_group_id)`: nur für den Admin (`role = 'admin'`); erzeugt sofort einen neuen.
- `preview_group_by_code(p_code)`: für angemeldete Personen; normalisiert den Code (Großbuchstaben,
  ohne Leer- und Bindestriche). Gibt bei gültigem Code nur `{ group_id, name, icon, member_count,
  invited_by, member_names, already_member }` zurück, sonst `null`. Kein Code, keine Ausgaben, keine Beträge.
- `join_group_with_code(p_code)`: prüft wie oben, trägt die Person als `member`/`active` ein
  (`on conflict do nothing` → wer schon Mitglied ist, bleibt es) und gibt die `group_id` zurück.
- Alternative verworfen: Code per RLS-Policy lesbar machen und direkt in `group_members` einfügen.
  Dann könnte die App beliebige Zeilen einfügen; die Prüfung gehört auf den Server.
- `invited_by` ist der Name der Person, die die Gruppe angelegt hat (`created_by`), so wie Figma 05
  „Invited by Emanuel“ zeigt.

### 3. App
- `logic/inviteCode.js` (rein, getestet): `normalizeCode('7k4p-2mxq') → '7K4P2MXQ'`,
  `formatCode → '7K4P – 2MXQ'`, `shareCode → '7K4P-2MXQ'`, `isCompleteCode`, `shareMessage`.
- `services/inviteService.js` ruft die vier Funktionen per `supabase.rpc` auf; Fehler wie in
  `groupService.js` („No connection to the server. Check your internet.“, ungültiger Code →
  „This code is not valid or has expired.“). Mock in `services/__mocks__/`.
- `InvitePeopleScreen` (Figma 04) und `JoinGroupScreen` (Figma 05) als Full-Screen-Modals im
  RootStack wie New group. Join: ein unsichtbares `TextInput` mit 8 Kästchen darüber, Vorschau
  sobald 8 Zeichen da sind; nach dem Beitreten `reloadGroups()` und die Gruppe öffnen.
- QR-Code: `react-native-qrcode-svg` (MIT, reines JavaScript auf `react-native-svg`, das schon
  installiert ist). Inhalt ist nur der Code „7K4P-2MXQ“, damit ein späterer In-App-Scan ihn lesen
  kann; ein Link würde ohne Deep Link ins Leere führen.
- Kopieren: `expo-clipboard` (über `npx expo install`, braucht einen neuen Build). Teilen:
  `Share` aus React Native, keine Bibliothek.

### 4. Anforderung „Invites come later“ aus add-groups
- add-groups ist noch nicht archiviert, `openspec/specs/groups` gibt es also noch nicht; ein
  REMOVED-Delta hätte nichts, worauf es sich beziehen kann. Deshalb: Beim Archivieren von
  add-groups wird diese Anforderung dort gestrichen (Task 5.2), bevor add-group-invites archiviert
  wird.

## Risks / Trade-offs
- [Code wird weitergegeben, Fremde treten bei] → Ohne Admin-Bestätigung ist das möglich; dafür
  gilt der Code nur 7 Tage, und der Admin kann ihn sofort erneuern. Bestätigung kann ein späterer
  Change nachrüsten (`status = 'pending'` gibt es schon).
- [Code raten] → 32⁸ ≈ 1,1 · 10¹² Codes; Supabase begrenzt Anfragen pro Zeit.
- [Neuer Build wegen `expo-clipboard`] → Einmal `npx expo run:android`; ohne Build stürzt
  „Copy code“ in der alten App ab. Im Team Bescheid geben.
- [Mitgliederzahl in der Vorschau verrät etwas über die Gruppe] → Nur mit gültigem Code, und Name
  und Mitglieder sieht man nach dem Beitreten ohnehin.

## Migration Plan
1. `supabase/migrations/20261209130000_add_group_invites.sql` ausführen (wiederholbar: `add column if not
   exists`, `create or replace function`). Bestehende Gruppen bekommen ihren Code beim ersten
   Öffnen von Invite people.
2. Neuer Android-Build für `expo-clipboard`.
3. Rückweg: Funktionen löschen, Spalten können bleiben; die alte App nutzt sie nicht.
