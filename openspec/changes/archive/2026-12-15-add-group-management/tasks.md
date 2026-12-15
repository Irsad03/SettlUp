# Tasks

## 1. Datenbank
- [x] 1.1 Migration `20261215120000_add_group_management.sql`: Status `left`, `update_group`, `remove_member`, `leave_group`, `delete_group` (mit Saldo-Prüfung)
- [x] 1.2 Migration in Supabase ausführen und mit SQL-Abfragen prüfen (Rechte, Saldo-Prüfung)

## 2. Daten und Logik
- [x] 2.1 `services/groupService.js`: `updateGroup`, `removeMember`, `leaveGroup`, `deleteGroup`; Mock anpassen
- [x] 2.2 `store/ExpenseStore.js`: Aktionen mit Neuladen der Gruppen
- [x] 2.3 `logic/groupSettings.js` (Header-Kommentar mit Spec-Verweis) und Tests

## 3. Anzeige
- [x] 3.1 `screens/GroupSettingsScreen.js`: Name/Icon, Währung, Mitglieder, Invite, Leave, Delete
- [x] 3.2 Zahnrad im Kopf von `GroupDetailScreen`, Route in `App.js`
- [x] 3.3 Tests in `__tests__/GroupSettings.test.js` für die Szenarien der Spec; `npm test` grün
- [x] 3.4 Im Android-Emulator (ein Konto, Test Group): Screen, Rollen, Salden, „Settle up first“, Währungssperre, Icon speichern geprüft. Entfernen, Verlassen und Löschen nur in Jest getestet, nicht an echten Gruppen

## 4. Abschluss
- [x] 4.1 `DATEIUEBERSICHT.md` ergänzen
- [x] 4.2 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 4.3 Archivieren
