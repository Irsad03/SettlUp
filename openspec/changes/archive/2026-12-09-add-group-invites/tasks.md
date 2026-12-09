# Tasks

## 1. Datenbank
- [x] 1.1 `supabase/migrations/20261209130000_add_group_invites.sql` mit Kommentar-Kopf (Spec-Verweis): Spalten `invite_code`, `invite_expires_at` in `groups`; Funktionen `get_invite_code`, `reset_invite_code`, `preview_group_by_code`, `join_group_with_code` (security definer, nur `authenticated`); wiederholbar
- [x] 1.2 Im Supabase-Projekt ausführen; README-Abschnitt „Supabase“ um die Datei ergänzen
- [x] 1.3 In einer Transaktion mit Rollback prüfen: Nichtmitglied bekommt keinen Code; Nicht-Admin kann nicht zurücksetzen; abgelaufener und zurückgesetzter Code werden abgelehnt; Beitreten trägt genau einmal als `member`/`active` ein; Vorschau liefert keine Ausgaben
- [x] 1.4 Im Android-Emulator: App startet und lädt die Gruppen wie bisher

## 2. Logik und Service
- [x] 2.1 `logic/inviteCode.js` (Header-Kommentar) mit `normalizeCode`, `formatCode`, `shareCode`, `isCompleteCode`, `shareMessage`; Tests in `logic/__tests__/inviteCode.test.js` mit „7K4P2MXQ“, „7k4p-2mxq“, „AAAA-BBBB“; `npm test` grün
- [x] 2.2 `services/inviteService.js` (Header-Kommentar) mit `getInviteCode`, `resetInviteCode`, `previewGroup`, `joinGroup` und den Fehlermeldungen aus der Spec
- [x] 2.3 `services/__mocks__/inviteService.js` (Mallorca Trip mit Code „7K4P2MXQ“), in `jest.setup.js` einbinden; `npm test` grün
- [x] 2.4 Im Android-Emulator: App startet ohne Fehler

## 3. Invite people (Figma 04)
- [x] 3.1 `npx expo install react-native-qrcode-svg expo-clipboard`; beide in `RESOURCES.md` mit Lizenz eintragen
- [x] 3.2 `screens/InvitePeopleScreen.js` (Header-Kommentar): QR, Code, „Valid for 7 days“, „Reset code“ nur für Admin mit Rückfrage, „Share code“, „Copy code“ mit „Code copied“; Hinweis „Only people with this code can join. No email addresses are shared with other members.“
- [x] 3.3 Modal in `App.js`; „⋯“ in `GroupDetailScreen` öffnet es; Karte in `NewGroupScreen` zeigt den neuen Hinweis
- [x] 3.4 Tests in `__tests__/GroupInvites.test.js` für „Open Invite people“, „Share code“, „Copy code“, „Reset code“, „Only the admin can reset“, „Tap Invite people on New group“; `npm test` grün
- [x] 3.5 Neuer Android-Build (`npx expo run:android`); im Emulator Invite people für „Mallorca Trip“ öffnen, teilen, kopieren, zurücksetzen

## 4. Join group (Figma 05)
- [x] 4.1 `screens/JoinGroupScreen.js` (Header-Kommentar): 8 Kästchen, „You are joining“ mit Icon, Name, „Invited by … · N members“ und Avataren, Button „Join group“, Meldungen für falschen Code und keine Verbindung
- [x] 4.2 Modal in `App.js`; „Join with code“ in `GroupListScreen` öffnet es; nach dem Beitreten Gruppen neu laden und die Gruppe öffnen
- [x] 4.3 Tests in `__tests__/GroupInvites.test.js` für „Max joins Mallorca Trip“, „Code with dash and small letters“, „Wrong or expired code“, „Already a member“, „No connection while joining“; `npm test` grün
- [x] 4.4 Im Android-Emulator mit zwei Konten: Konto A teilt den Code einer Gruppe, Konto B tritt bei und sieht die Ausgaben; falscher Code und Flugmodus zeigen die Meldungen (09.12.: „Test Group“, Code G5H6-2QGL, zweites Konto „test2“)

## 5. Abschluss
- [x] 5.1 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 5.2 Vor dem Archivieren: in add-groups die Anforderung „Invites come later“ streichen und add-groups archivieren
- [x] 5.3 Im Android-Emulator: add-expense-storage Task 4.2 mit den zwei Konten aus 4.4 nachholen („Lisa sees Anna's expense“, „Balances follow shared expenses“)

## Workflow follow-up
- Review im Team gegen Figma 02–06, danach „Archive the add-group-invites change“ (nach 5.2).
