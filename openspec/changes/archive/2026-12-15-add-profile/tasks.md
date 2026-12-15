# Tasks

## 1. Daten und Logik
- [x] 1.1 `services/authService.js`: Profil mit `defaultCurrency`, `memberSince` laden, `updateProfile`; Mock anpassen
- [x] 1.2 `store/AuthStore.js`: `updateProfile`
- [x] 1.3 `logic/profile.js` (Header-Kommentar mit Spec-Verweis): `profileStats`, `validateName`, `expensesCsv`
- [x] 1.4 Tests in `logic/__tests__/profile.test.js`; `npm test` grün

## 2. Anzeige (Figma 22)
- [x] 2.1 `screens/ProfileScreen.js` statt `SettingsScreen.js`: Kopf mit Pillen, Account, Data, Log out
- [x] 2.2 Name ändern, Währung wählen, Export über `Share`, Version aus `app.json`
- [x] 2.3 `screens/NewGroupScreen.js`: Standardwährung vorausgewählt
- [x] 2.4 Tests in `__tests__/Profile.test.js` für die Szenarien der Spec; `npm test` grün
- [x] 2.5 Im Android-Emulator: Name ändern (zweites Konto sieht ihn), CHF als Standard, Export-Menü

## 3. Abschluss
- [x] 3.1 `DATEIUEBERSICHT.md` ergänzen
- [x] 3.2 `npm test` und `openspec validate --all --strict` ohne Fehler
- [x] 3.3 Review gegen Figma 22, danach archivieren
