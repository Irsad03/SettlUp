# Tasks

## 1. Datenbank
- [x] 1.1 `supabase/migrations/…_add_groups.sql`: `groups`, `group_members`, `create_group`, RLS
- [x] 1.2 Lokal mit Postgres prüfen: nur Mitglieder sehen eine Gruppe
- [x] 1.3 SQL im Supabase SQL Editor ausführen (Tabellen `groups`, `group_members` und `create_group` sind im Projekt vorhanden, geprüft 09.12.)

## 2. App
- [x] 2.1 `groupService.js` (laden, anlegen) mit Mock für Tests
- [x] 2.2 ExpenseStore: Gruppen und Personen aus dem Service, `createGroup`, `reloadGroups`
- [x] 2.3 Screens nutzen `usePeople()` und `useCurrentUser()` statt `mockData`
- [x] 2.4 GroupListScreen: leere Liste, Neuladen, Links „+ New group“ und „Join with code“
- [x] 2.5 NewGroupScreen (Figma 03)

## 3. Abschluss
- [x] 3.1 Szenario-Tests in `__tests__/Groups.test.js`, `npm test` grün
- [x] 3.2 `openspec validate --all --strict`
- [x] 3.3 Am Handy eine Gruppe anlegen, App neu starten, Gruppe ist noch da; danach archivieren (im Emulator geprüft 09.12.: „Test Group“ ist nach Neustart noch da)
