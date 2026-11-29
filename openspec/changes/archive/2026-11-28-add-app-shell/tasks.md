# Tasks

## 1. Grundlagen
- [x] 1.1 React Navigation, Screens, Safe Area, Vector Icons, expo-font, expo-asset mit `npx expo install`
- [x] 1.2 `theme/colors.js`, `theme/typography.js`, `theme/layout.js` aus Figma 02/06
- [x] 1.3 `logic/formatMoney.js` mit Tests (+€64.20, −€12.50, €0.00, €1,248.60)
- [x] 1.4 `store/mockData.js` mit den drei Gruppen aus Figma 02, Salden über `logic/`
- [x] 1.5 Testdaten Mallorca Trip um „Airbnb Palma“ aus Figma 06 ergänzt (Total spent €1,248.60)

## 2. Navigation
- [x] 2.1 `App.js`: Root-Stack (Tabs + Modal AddExpense), Groups-Stack (GroupList → GroupDetail)
- [x] 2.2 Schwebende Tab-Leiste mit vier Tabs und Feather-Icons
- [x] 2.3 Platzhalter ActivityScreen, AllExpensesScreen, SettingsScreen, AddExpenseScreen

## 3. Screens
- [x] 3.1 GroupListScreen: Kopf mit Begrüßung und Gesamtsaldo, Gruppenkarten (GroupCard, MemberAvatar)
- [x] 3.2 GroupDetailScreen: Kopf mit Total spent und eigenem Saldo, FloatingActionButton
- [x] 3.3 Statusleiste hell auf dunklem Kopf, dunkel auf hellem Hintergrund

## 4. Prüfen
- [x] 4.1 Navigationstests mit Testing Library (`__tests__/App.test.js`), `npm test` grün
- [x] 4.2 JS-Bundle baut (`npx expo export --platform android`), `openspec validate --strict`
- [x] 4.3 RESOURCES.md ergänzt
- [x] 4.4 In Android Studio neu bauen (▶ Run) und alle Szenarien durchklicken (28.11. auf dem Handy per WLAN-Debugging)
- [x] 4.5 Auf dem Handy prüfen: Tab-Leiste und Button liegen über der Android-Navigationsleiste
