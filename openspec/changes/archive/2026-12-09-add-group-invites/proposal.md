# Proposal: add-group-invites

## Why
Bisher kann man nur eigene Gruppen anlegen, andere Personen kommen nicht hinein. „Join with code“
und „Invite people“ zeigen nur einen Hinweis (add-groups). Ohne Beitreten ist SettlUp eine App für
eine Person: Ausgaben teilen, Salden und Settle up ergeben erst mit mehreren Mitgliedern Sinn.
Außerdem wartet add-expense-storage (Task 4.2) auf einen echten Test mit zwei Konten.

## What Changes
- **Invite people** (Figma 04): Jede Gruppe hat einen Join-Code aus 8 Zeichen, angezeigt als
  „7K4P – 2MXQ“, 7 Tage gültig („Valid for 7 days“), dazu ein QR-Code mit demselben Code.
  „Share code“ öffnet das Teilen-Menü des Handys mit einem kurzen Text samt Code, „Copy code“
  kopiert den Code. Der Admin der Gruppe kann mit „Reset code“ einen neuen Code erzeugen; der alte
  gilt dann nicht mehr.
- Geöffnet wird Invite people über den Knopf „⋯“ oben rechts in der Gruppe (Figma 06). Die Karte
  „Invite people“ in New group (Figma 03) sagt, dass man direkt nach dem Anlegen einladen kann.
- **Join group** (Figma 05): „Join with code“ auf Your groups (Figma 02) öffnet den Screen. Code
  eingeben; sobald 8 Zeichen da sind, zeigt „You are joining“ Gruppe, Icon, „Invited by …“ und die
  Zahl der Mitglieder. „Join group“ macht die Person sofort zum Mitglied und öffnet die Gruppe.
- Falscher oder abgelaufener Code: Meldung, niemand wird eingetragen. Wer schon Mitglied ist,
  landet direkt in der Gruppe.

Bewusste Abweichungen von Figma (im Team entschieden):
- Kein Bestätigen durch den Admin: Der Schalter „Approve new members“, „Request to join“ und die
  Anfrage „Max wants to join“ mit „Accept“ fallen weg. Wer den Code hat, ist sofort Mitglied.
- Kein QR-Scan im Join-Screen („Scan QR code“): Die Kamera kommt mit add-receipt-scan; der QR-Code
  wird hier nur angezeigt.
- „Share link“ heißt „Share code“: Es wird der Code geteilt, ein Link, der die App öffnet
  (Deep Link), kommt später.

Nicht in diesem Change: Mitglieder entfernen oder Gruppe verlassen, Deep Links, QR scannen.

Figma-Screens: 02 Groups, 03 Create group, 04 Invite people, 05 Join group, 06 Group – Expenses.
Features aus der Feature-Liste (Konzept Abschnitt 3): 1 Create and manage groups – „add or remove
members“ (Must), hier der Teil „add members“.

## Capabilities

### New Capabilities
- `group-invites`: Join-Code einer Gruppe anzeigen, teilen, kopieren und erneuern; mit einem Code
  einer Gruppe beitreten.

### Modified Capabilities
- keine. Die Anforderung „Invites come later“ aus add-groups wird abgelöst; da add-groups noch
  nicht archiviert ist, wird sie dort vor dem Archivieren gestrichen (siehe design.md).

## Impact
Braucht add-auth, add-groups und add-expense-storage.

- Neue Migration `supabase/migrations/20261209130000_add_group_invites.sql`: Spalten `invite_code` und
  `invite_expires_at` in `groups`, Funktionen `get_invite_code`, `reset_invite_code`,
  `preview_group_by_code`, `join_group_with_code`.
- Neu: `screens/InvitePeopleScreen.js`, `screens/JoinGroupScreen.js`, `logic/inviteCode.js`
  (Code formatieren und prüfen), `services/inviteService.js` mit Mock.
- Geändert: `App.js` (zwei neue Modals), `screens/GroupDetailScreen.js` („⋯“),
  `screens/GroupListScreen.js` („Join with code“), `screens/NewGroupScreen.js` (Hinweis).
- Neue Bibliotheken: `react-native-qrcode-svg` (nur JavaScript, nutzt `react-native-svg`) und
  `expo-clipboard` (nativ → einmal neuer Android-Build mit `npx expo run:android`).
