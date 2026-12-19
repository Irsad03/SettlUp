# SettlUp – Dateiübersicht

## Ordner

| Ordner | Wofür |
| --- | --- |
| `screens/` | Bildschirme der App, eine Datei pro Screen |
| `components/` | wiederverwendbare Bausteine, aus denen die Screens bestehen |
| `logic/` | reine Rechenfunktionen ohne Oberfläche, mit Tests |
| `services/` | Zugriff auf Supabase (Login, Datenbank, Fotos) |
| `store/` | gemeinsamer Zustand: angemeldete Person, Gruppen, Ausgaben |
| `theme/` | Farben, Schrift, Abstände, Icons, Kategorien |
| `supabase/migrations/` | SQL für Tabellen, Funktionen und Zugriffsregeln |
| `__tests__/` | Tests der ganzen App (Klickabläufe) |
| `assets/` | App-Icon und Splash-Bild |
| `design/icon-final/` | App-Store-Icon in 1024 × 1024 |
| `openspec/` | Anforderungen (`specs/`) und geplante Änderungen (`changes/`) |
| `android/` | Android-Studio-Projekt, von Expo erzeugt |
| `.agents/` | OpenSpec-Befehle für KI-Assistenten |

## Hauptordner

| Datei | Wofür |
| --- | --- |
| `App.js` | Startpunkt: Navigation mit vier Tabs (Groups, Activity, All expenses, Profile), ohne Anmeldung Welcome / Sign up / Sign in |
| `index.js` | registriert `App` bei Expo |
| `app.json` | App-Name, Paketname, Icons, Berechtigungen |
| `package.json`, `package-lock.json` | Bibliotheken und npm-Befehle |
| `jest.setup.js` | Vorbereitung für die Tests |
| `.env`, `.env.example` | Zugangsdaten für Supabase und leere Vorlage dazu |
| `README.md` | App starten, Supabase, Besonderheiten |
| `APP_STORE_DESCRIPTION_AND_ICON.md` | App Definition Statement und App-Store-Beschreibung |
| `RESOURCES.md` | Ressourcen und Lizenzen |
| `AGENTS.md` | Projektregeln für KI-Assistenten |

## `screens/`

Jede Datei enthält eine Komponente mit dem Namen der Datei.

| Datei | Wofür |
| --- | --- |
| `ActivityScreen.js` | Tab „Activity“: Ausgaben, Zahlungen und Beitritte aller Gruppen, nach Tag oder nach Gruppe, mit Filter-Chips. Ausgabe antippen öffnet das Detail, Zahlung antippen kann sie löschen. |
| `AddExpenseScreen.js` | Neue Ausgabe Schritt 1: Gruppe, Zahler, Betrag über Ziffernfeld, Titel mit vorgeschlagener Kategorie. Auch zum Bearbeiten einer bestehenden Ausgabe. |
| `AllExpensesScreen.js` | Tab „All expenses“: Ausgaben aller Gruppen nach Tag oder nach Gruppen (aufklappbar), Chips „All“ / pro Gruppe, Kacheln Total, Your share, Expenses (bei mehreren Währungen eine Zeile pro Währung). Antippen öffnet das Detail im eigenen Stack des Tabs. |
| `AllSquareScreen.js` | „All square!“ mit Konfetti, sobald nach „Mark as paid“ niemand mehr etwas schuldet: Gesamtsumme, Anzahl Ausgaben und Tage. |
| `ExpenseDetailScreen.js` | Detail einer Ausgabe: Betrag, Datum, Kategorie, „Paid by“, Anteile pro Person (bei Pie mit Prozent, bei Items mit Posten), Belegfoto falls vorhanden. Stift = bearbeiten, „Delete expense“ = löschen mit Rückfrage (Foto wird mitgelöscht). Ist jemand mit Anteil nicht mehr in der Gruppe, ist die Ausgabe gesperrt. |
| `GroupDetailScreen.js` | Gruppenseite: Kopf mit „Total spent“, Mitgliedern und eigenem Saldo, Reiter Expenses / Balances / Stats, Button „Add expense“. |
| `GroupListScreen.js` | Startseite im Tab Groups: Begrüßung, Gesamtsaldo („You get“ / „You owe“), Gruppenkarten. Lädt Gruppen aus Supabase, nach unten ziehen lädt neu, „+ New group“. |
| `GroupSettingsScreen.js` | „Group settings“ über das Zahnrad: Admins ändern Name, Icon und Währung (nur ohne Ausgaben), entfernen Mitglieder mit Saldo 0 und löschen die Gruppe. Alle laden ein und verlassen die Gruppe mit Saldo 0, sonst „Settle up first“. Mitglieder ohne Admin-Rolle sehen „Only the admin can change …“. |
| `InvitePeopleScreen.js` | „Invite people“ aus Gruppe oder Group settings: QR-Code und 8-stelliger Join-Code („Valid for 7 days“), „Copy code“, „Share“. Admins können einen neuen Code erzeugen. |
| `JoinGroupScreen.js` | „Join group“: Code eintippen oder „Scan QR code“, Vorschau der Gruppe (Name, Icon, Mitglieder), „Join“. Ungültiger oder abgelaufener Code zeigt eine Fehlermeldung. |
| `NewGroupScreen.js` | Neue Gruppe: Name, eines von sechs Icons, Währung (EUR/CHF/USD/GBP), Mitglieder „You · Admin“. „Create group“ speichert in Supabase. Eingeladen wird danach in der Gruppe. |
| `ProfileScreen.js` | Tab „Profile“: Kennzahlen, Name und Standardwährung ändern, Version, „Log out“. |
| `SignInScreen.js` | Anmelden mit E-Mail und Passwort, Fehlermeldung „Email or password is wrong“. |
| `SignUpScreen.js` | Konto anlegen: Name, E-Mail, Passwort (min. 6 Zeichen). Button erst aktiv, wenn alles passt. |
| `SplitDoneScreen.js` | „Split done!“: Beleg-Karte, Anteile, wer wem wie viel schuldet. „Done“ oder „Add another expense“. |
| `SplitExpenseScreen.js` | Schritt 2 „Split it“ mit drei Reitern: **Equal** (Häkchen pro Person), **Pie** (Torte), **Items** (Posten zuordnen). „Save expense“ speichert. |
| `WelcomeScreen.js` | Erster Screen ohne Anmeldung: App-Icon als Logo, Slogan, Beispielkarte „Mallorca Trip“, Buttons „Get started“ (→ Sign up) und „I already have an account“ (→ Sign in). |

## `components/`

Jede Datei enthält eine Komponente mit dem Namen der Datei. Zusätzlich: `CurrencyOptions` in
`CurrencyPicker.js` und `useReceiptUrl` in `ReceiptViewer.js`.

| Datei | Wofür |
| --- | --- |
| `ActivityRow.js` | Eine Zeile im Tab Activity: Avatar, „Anna added Dinner at Can Paco“, „Mallorca Trip · 19:42“, rechts „−€24.00 you owe“. |
| `AuthLayout.js` | Gemeinsamer Rahmen für Sign up und Sign in: Zurück-Button, Titel, scrollt über der Tastatur, Link unten. |
| `BalancesTab.js` | Reiter „Balances“ einer Gruppe: Saldo pro Person mit Balken, Zahlungsvorschläge aus Settle up, „Mark as paid“ (nur Zahler oder Empfänger). |
| `CategoryIcon.js` | Quadratische Kachel mit Kategorie-Icon (Essen, Einkauf, Auto …). |
| `CurrencyPicker.js` | Währungsfeld zum Aufklappen (New group, Group settings; dort gesperrt, sobald es Ausgaben gibt). `CurrencyOptions` ist die Liste allein (Profil). |
| `DonutChart.js` | Ring-Diagramm mit `react-native-svg`, ein Bogen pro Kategorie, in der Mitte „Total“ und Betrag. |
| `ErrorBoundary.js` | Fängt Render-Fehler ab und zeigt „Something went wrong“ mit „Try again“ statt eines Absturzes. |
| `ExpenseRow.js` | Eine Zeile der Ausgabenliste: Kategorie-Icon, Titel, „Anna paid“, „you owe“/„you lent“/„only you“/„not involved“. Mit `groupName` (All expenses) „Mallorca Trip · Anna paid“. |
| `FilterChips.js` | Waagrecht scrollbare Filter-Chips im dunklen Kopf (Activity: All/Expenses/Payments …, All expenses: eine pro Gruppe). |
| `FloatingActionButton.js` | Schwebender Button „Add expense“ rechts unten. |
| `GroupCard.js` | Karte einer Gruppe in der Liste: Icon, Name, Mitglieder, eigener Saldo in Grün/Rot/Grau in der Währung der Gruppe. Höchstens 4 Avatare, damit „6 people“ nicht in den Saldo läuft. |
| `GroupIcon.js` | Zeichnet eines der sechs Gruppen-Icons. |
| `GroupSectionHeader.js` | Aufklappbarer Gruppenkopf (Icon, Name, Anzahl, Pfeil) in der Ansicht „By group“. |
| `IconPicker.js` | Auswahl der sechs Gruppen-Icons in New group und Group settings. |
| `ItemsSplit.js` | Posten erfassen und Personen zuordnen, Anzeige „€62.00 of €96.00 assigned“. Antippen statt Drag-and-drop. Mülleimer in der Zeile des gewählten Postens, Hinweis „ADD AN ITEM FIRST“ / „TAP AN ITEM ABOVE“. |
| `MemberAvatar.js` | Runder Avatar mit Anfangsbuchstaben, optional überlappend. |
| `NotFoundState.js` | „Group not found“ / „Expense not found“ mit „Go back“, wenn ein Screen eine gelöschte Gruppe oder Ausgabe öffnen soll. |
| `PieSplit.js` | Tortendiagramm zum Aufteilen: ziehbare Griffe, Personen antippen zum Entfernen. |
| `PrimaryButton.js` | Breiter Hauptbutton unten („Next: split €96.00“, „Save expense“). |
| `QrScanner.js` | Kamera im Vollbild (`expo-camera`) für „Scan QR code“ in Join group: fragt nach der Kamera-Erlaubnis und liefert den ersten gelesenen QR-Code. |
| `ReceiptPicker.js` | „Add receipt photo“ in Add/Edit expense: „Take photo“ oder „Choose from gallery“ (`expo-image-picker`), Vorschau mit „Replace“ und „Remove“. |
| `ReceiptViewer.js` | Belegfoto im Detail: Vorschau, Tippen öffnet Vollbild mit „Close“. Lädt über einen signierten Link (`useReceiptUrl`). |
| `SegmentedControl.js` | Umschalter mit Reitern (Expenses/Balances/Stats und Equal/Pie/Items). |
| `StatsTab.js` | Reiter „Stats“ einer Gruppe: „Spending by category“ mit Donut und Legende, „Paid per person“ mit Balken, Kacheln „Per person“, „Expenses“, „Days“. Ohne Ausgaben „No expenses yet“. |
| `TextField.js` | Eingabefeld mit kleiner Beschriftung darüber und optionalem Hinweis darunter. |
| `UndoBar.js` | Dunkle Leiste „Payment recorded · Undo“ nach „Mark as paid“ (Balances und „All square!“), 5 Sekunden sichtbar. |
| `useStatusBarStyle.js` | Eigener Hook: setzt die Statusleiste hell oder dunkel, sobald ein Screen sichtbar wird. |
| `ViewToggle.js` | Kleiner Umschalter zwischen „By day“ und „By group“ in Activity und All expenses. |

## `logic/`

Alle Beträge sind ganze Cent.

| Datei | Wofür | Funktionen |
| --- | --- | --- |
| `activityFeed.js` | Tab „Activity“: Einträge aus Ausgaben, Zahlungen und Beitritten, gefiltert und nach Tag oder Gruppe sortiert. | `buildActivity`, `filterActivity`, `groupActivityByDay`, `groupActivityByGroup`, `activityDayTime`, `activityTime`, `formerPayers`, `activityText` |
| `allExpenses.js` | Tab „All expenses“: Ausgaben aller Gruppen sammeln, filtern und pro Währung summieren. | `filterChips`, `collectExpenses`, `expenseTotals`, `groupExpensesByGroup` |
| `amountInput.js` | Logik des Ziffernfelds: Tastendruck verarbeiten, Text ↔ Cent umrechnen. | `pressKey`, `textToCents`, `centsToText` |
| `authForm.js` | Prüft Sign-up/Sign-in-Eingaben und übersetzt Supabase-Fehler in verständliche Meldungen. | `isValidEmail`, `signUpProblems`, `canSignIn`, `authErrorMessage` |
| `balanceView.js` | Aufbereitung für Startseite, Reiter „Balances“ und „All square!“: Salden, Sätze, wer „Mark as paid“ darf. | `groupBalances`, `myBalance`, `groupSettlement`, `balanceRows`, `paymentLabel`, `canMarkAsPaid`, `isAllSquare`, `balanceTotals`, `allSquareSummary` |
| `computeBalances.js` | Berechnet den Saldo pro Person aus Ausgaben und Zahlungen. Die Summe aller Salden ist 0. | `computeBalances` |
| `errorMessages.js` | Wandelt Netzwerk- und Supabase-Fehler in kurze, verständliche Sätze um. | `isNetworkError`, `serviceError` |
| `expenseList.js` | Ausgabenliste nach Tag gruppieren, Datumstexte, „you owe / you lent“ für die angemeldete Person. | `toDateKey`, `formatDay`, `dayHeading`, `sortNewestFirst`, `groupExpensesByDay`, `myPart`, `paidByText` |
| `expenseRows.js` | Wandelt Ausgaben in Supabase-Zeilen um und zurück, sortiert sie nach Gruppe. | `expenseFromRow`, `expensesByGroup`, `expenseToRow` |
| `formatMoney.js` | Cent → Text wie „€96.00“, „+€64.20“, „−€12.50“. | `formatMoney` |
| `groupRows.js` | Wandelt Supabase-Zeilen (Gruppen, Mitglieder, Profile) in das Format der Screens um. | `groupFromRow`, `numberSameNames`, `groupsFromRows` |
| `groupSections.js` | Aufklappbare Abschnitte pro Gruppe für die Ansicht „By group“. | `sectionsByGroup` |
| `groupSettings.js` | Regeln für Group settings: Admin, Währung änderbar, Mitglied entfernen, Gruppe verlassen. | `isAdmin`, `canChangeCurrency`, `memberRemoval`, `leaving`, `validateGroupName` |
| `groupStats.js` | Reiter „Stats“: Prozent pro Kategorie, bezahlt pro Person, Kennzahlen. | `wholePercents`, `spendingByCategory`, `paidPerPerson`, `groupKeyFigures` |
| `inviteCode.js` | 8-stellige Join-Codes: Eingabe säubern, prüfen, anzeigen, teilen, aus QR-Code lesen. | `normalizeCode`, `isCompleteCode`, `codeFromQr`, `formatCode`, `shareCode`, `shareMessage`, `validForText` |
| `itemSplit.js` | Posten: Betrag einlesen, Personen zuordnen, prüfen ob alles zugeordnet ist. | `parseAmount`, `toggleAssignee`, `toggleAll`, `isAssignedToAll`, `itemsSummary`, `totalsByPerson` |
| `memberColors.js` | Feste Avatar-Farbe pro Person (du = Primärfarbe, andere aus der Figma-Palette). | `assignColors` |
| `names.js` | Gemeinsame Prüfung für Personen- und Gruppennamen (höchstens 40 Zeichen). | `nameProblem` |
| `pieSplit.js` | Mathematik der Torte: Prozent und Winkel umrechnen, Griffe verschieben, Ringstücke zeichnen. | `equalPercents`, `boundariesFromPercents`, `percentsFromBoundaries`, `moveBoundary`, `angleToPercent`, `percentToPoint`, `ringSlicePath`, `nearestBoundary` |
| `profile.js` | Tab „Profile“: Gruppen und Freunde zählen, Jahr der Registrierung, Namen prüfen. | `profileStats`, `countLabel`, `memberSinceYear`, `validateName` |
| `settlementRows.js` | Wandelt Ausgleichszahlungen aus Supabase in das Format der App um, sortiert nach Gruppe. | `settlementFromRow`, `settlementsByGroup` |
| `settleUp.js` | Schlägt möglichst wenige Ausgleichszahlungen vor (größter Schuldner zahlt größtem Gläubiger). | `settleUp` |
| `splitAmount.js` | Teilt einen Betrag gleich, nach Prozent oder nach Posten auf. Die Anteile ergeben immer genau den Gesamtbetrag. | `splitEqual`, `splitByPercent`, `splitByItems`, `shareRange` |
| `splitSummary.js` | Wer schuldet dem Zahler wie viel („Split done!“), Anzahl Beteiligte und ehemalige Mitglieder. | `debtsFromExpense`, `participantCount`, `formerParticipants` |
| `suggestCategory.js` | Schlägt aus dem Titel eine Kategorie vor („Dinner“ → Food), Antippen wechselt zur nächsten. | `suggestCategory`, `nextCategory` |

`logic/__tests__/` enthält die Tests dazu, `logic/fixtures/mallorcaTrip.js` die Testdaten.

## `services/`

| Datei | Wofür | Funktionen |
| --- | --- | --- |
| `authService.js` | Registrieren, anmelden, abmelden, Profil ändern (Supabase Auth). | `getCurrentUser`, `signUp`, `signIn`, `signOut`, `updateProfile`, `onSignedOut` |
| `expenseService.js` | Ausgaben laden, speichern und löschen. | `fetchExpenses`, `saveExpense`, `deleteExpense` |
| `groupService.js` | Gruppen laden, anlegen, ändern, verlassen und löschen, Mitglieder entfernen. | `fetchGroups`, `createGroup`, `updateGroup`, `removeMember`, `leaveGroup`, `deleteGroup` |
| `inviteService.js` | Join-Code laden und erneuern, Gruppe zum Code anzeigen, beitreten. | `getInviteCode`, `resetInviteCode`, `previewGroup`, `joinGroup` |
| `receiptService.js` | Belegfotos im privaten Speicher `receipts` hochladen, löschen und über einen Link (1 Stunde gültig) anzeigen. | `receiptPath`, `attachReceipt`, `detachReceipt`, `removeReceiptFile`, `removeGroupReceipts`, `receiptUrl` |
| `settlementService.js` | Ausgleichszahlungen laden, als bezahlt eintragen und löschen. | `fetchSettlements`, `markAsPaid`, `deleteSettlement`, `undoSettlement` |
| `supabase.js` | Erstellt den Supabase-Client mit den Werten aus `.env` und speichert die Session auf dem Gerät. | `requireSupabase` |

`services/__mocks__/` enthält für die Tests Ersatz ohne Internet.

## `store/`

| Datei | Wofür | Funktionen |
| --- | --- | --- |
| `AuthStore.js` | Wer ist angemeldet? `useAuth` liefert `user`, `signIn`, `signUp`, `signOut`, `updateProfile`. | `AuthProvider`, `useAuth` |
| `ExpenseStore.js` | Gruppen, Personen, Ausgaben und Zahlungen für die ganze App. | `expenseReducer`, `ExpenseStoreProvider`, `useGroups`, `useGroup`, `usePeople`, `useCurrentUser`, `useGroupsStatus`, `useExpenseActions` |
| `mockData.js` | Beispielgruppen und -personen, nur für Tests. | – |

## `theme/`

| Datei | Wofür | Funktionen |
| --- | --- | --- |
| `categories.js` | Ausgaben-Kategorien mit Name, Icon und Farbe. | `getCategory` |
| `colors.js` | Farbpalette der App, Farbe eines Betrags (grün, rot, grau). | `amountColor` |
| `groupIcons.js` | Die sechs Gruppen-Icons (Sonne, Haus, Berg, Leute, Ticket, Auto) und die vier Währungen. | `getGroupIcon`, `getCurrency` |
| `layout.js` | Maße der schwebenden Tab-Leiste, damit nichts darunter verschwindet. | `aboveTabBar` |
| `typography.js` | Schriftgrößen/-gewichte, Abstände (`spacing`), Eckenradien (`radius`). | – |

## `supabase/migrations/`

| Datei | Wofür |
| --- | --- |
| `20261129120000_add_auth.sql` | Tabelle `profiles` (Name, E-Mail, Währung, Sprache) zu jedem Konto, wird bei Registrierung automatisch angelegt; Zugriffsregeln (RLS). |
| `20261129130000_add_groups.sql` | Tabellen `groups` und `group_members`, Funktion zum Anlegen einer Gruppe mit dir als Admin, Zugriffsregeln: man sieht nur eigene Gruppen. |
| `20261209120000_add_expenses.sql` | Tabelle `expenses` mit Anteilen pro Person, Prüffunktion (Anteile = Betrag), Zugriffsregeln: nur Mitglieder der Gruppe. |
| `20261209130000_add_group_invites.sql` | Join-Code pro Gruppe (7 Tage gültig), Funktionen `get_invite_code`, `reset_invite_code`, `preview_group_by_code`, `join_group_with_code`. |
| `20261209140000_add_settlements.sql` | Funktionen `mark_as_paid` und `undo_settlement` für Ausgleichszahlungen. |
| `20261215120000_add_group_management.sql` | Status `left`, Funktionen `update_group`, `remove_member`, `leave_group`, `delete_group`; prüft Admin-Rolle und Saldo 0 auf dem Server. |
| `20261215130000_add_receipt_photos.sql` | Spalte `expenses.receipt_path`, privater Storage-Bucket `receipts`, nur Mitglieder der Gruppe dürfen Fotos sehen und ändern. |
| `20261215140000_add_delete_settlement.sql` | Funktion `delete_settlement`: Zahler, Empfänger oder wer die Zahlung eingetragen hat, kann sie löschen (Tab Activity). |

## `__tests__/`

| Datei | Prüft |
| --- | --- |
| `Activity.test.js` | Tab Activity |
| `AllExpenses.test.js` | Tab All expenses |
| `App.test.js` | Tabs, Gruppenliste → Detail, Modal „Add expense“. |
| `Auth.test.js` | Welcome, Registrieren, Anmelden, falsches Passwort, Abmelden. |
| `Balances.test.js` | Reiter Balances, Settle up, „Mark as paid“, „All square!“. |
| `Expenses.test.js` | Ausgabe anlegen, gleich aufteilen, Detail, bearbeiten, löschen. |
| `ExpenseStorage.test.js` | Ausgaben werden gespeichert, neu geladen und gelöscht. |
| `GroupCard.test.js` | Gruppenkarte mit 6 Personen: 4 Avatare, Saldo bleibt lesbar. |
| `GroupInvites.test.js` | Invite people, Code kopieren und teilen, Join group mit gültigem und ungültigem Code, QR-Code scannen. |
| `Groups.test.js` | Gruppen laden, leere Liste, neue Gruppe anlegen. |
| `GroupSettings.test.js` | Name, Icon, Währung ändern, Mitglied entfernen, Gruppe verlassen und löschen, Hinweis für Nicht-Admins. |
| `Profile.test.js` | Tab Profile |
| `ReceiptPhotos.test.js` | Belegfoto aufnehmen, auswählen, ersetzen, entfernen und anzeigen. |
| `ReviewFixes.test.js` | Fixes aus dem Review: keine Glocke und keine Scan-Karte, Einladen aus der Gruppe, Titel max. 60 Zeichen, „not found“-Screens, Error Boundary. |
| `Statistics.test.js` | Reiter Stats |
| `UnequalSplits.test.js` | Pie, Items (auch Posten anlegen/löschen und Hinweistext), „Split done!“. |
