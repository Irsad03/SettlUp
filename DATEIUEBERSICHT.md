# SettlUp – Dateiübersicht

Stand: 17. Dezember 2026. Diese Datei erklärt jede Datei, die Claude im SettlUp-Projekt erstellt oder
bearbeitet hat, und sagt, wo du was findest.

Quellenangaben in Klammern beziehen sich auf die Kursfolien im Ordner `Slides`
(z. B. „Folie 03 S. 10“ = `03_HandsOnPt1.pdf`, Seite 10). „Figma 06“ meint Screen 06 im Figma-File
„SplitSmart – Prototype“, Seite „SettlUp – Final (Presentation)“.

---

## 1. Wo liegt das Projekt überhaupt?

| Ort | Was ist das? | Damit arbeiten? |
| --- | --- | --- |
| `C:\Users\irsad\FHV\semester_5\Mobile_Anwendungsentwicklung\SettlUp` | **Die echte App.** Gleicher Ordner wie das GitHub-Repo `Irsad03/SettlUp`. Hier öffnest du VS Code und `android/` in Android Studio. | **Ja, das ist die Hauptquelle.** |

**Kurz:** Alles, was du abgeben oder ändern willst, liegt im Ordner `SettlUp` auf deinem Laptop.
Die Abschnitte 3 bis 5 beschreiben diesen Ordner.

---

## 2. Wo finde ich was? (Schnellsuche)

| Ich suche … | Datei(en) im Ordner `SettlUp` |
| --- | --- |
| **Startpunkt der App, Navigation (Tabs, Stacks, Modal)** | `App.js` (Navigation: Folie 04 S. 43–45, Folie 05 S. 12–27) |
| **Login / Registrieren / Abmelden** | Screens: `screens/WelcomeScreen.js`, `screens/SignUpScreen.js`, `screens/SignInScreen.js`, `screens/ProfileScreen.js` (Log out) · Zustand: `store/AuthStore.js` · Supabase: `services/authService.js` · Prüfregeln: `logic/authForm.js` · Rahmen: `components/AuthLayout.js` |
| **Gruppenliste (Startseite)** | `screens/GroupListScreen.js`, Karte: `components/GroupCard.js` |
| **Neue Gruppe anlegen** | `screens/NewGroupScreen.js`, Icons/Währungen: `theme/groupIcons.js`, Supabase: `services/groupService.js` |
| **Gruppendetail mit Ausgabenliste** | `screens/GroupDetailScreen.js`, Zeile: `components/ExpenseRow.js`, Aufbereitung: `logic/expenseList.js` |
| **Neue Ausgabe (Betrag, Titel, Zahler)** | `screens/AddExpenseScreen.js`, Ziffernfeld-Logik: `logic/amountInput.js`, Kategorie-Vorschlag: `logic/suggestCategory.js` |
| **Ausgabe aufteilen (Equal / Pie / Items)** | `screens/SplitExpenseScreen.js`, Torte: `components/PieSplit.js` + `logic/pieSplit.js`, Posten: `components/ItemsSplit.js` + `logic/itemSplit.js` |
| **„Split done!“-Seite** | `screens/SplitDoneScreen.js`, `logic/splitSummary.js` |
| **Detail einer Ausgabe, Bearbeiten, Löschen** | `screens/ExpenseDetailScreen.js` |
| **Gruppe verwalten (Name, Icon, Währung, Mitglieder entfernen, verlassen, löschen)** | `screens/GroupSettingsScreen.js` (Zahnrad in der Gruppe), Regeln: `logic/groupSettings.js`, Supabase: `services/groupService.js`, SQL: `supabase/migrations/20261215120000_add_group_management.sql` |
| **Belegfoto zu einer Ausgabe (ohne Texterkennung)** | Auswahl: `components/ReceiptPicker.js` (in Add/Edit expense), Anzeige: `components/ReceiptViewer.js` (im Detail), Supabase Storage: `services/receiptService.js`, SQL: `supabase/migrations/20261215130000_add_receipt_photos.sql` |
| **Salden, Settle up, „Mark as paid“ (Reiter „Balances“)** | `components/BalancesTab.js`, Zeilen und Texte: `logic/balanceView.js`, „All square!“: `screens/AllSquareScreen.js`, Supabase: `services/settlementService.js`, Umwandeln: `logic/settlementRows.js`, SQL: `supabase/migrations/20261209140000_add_settlements.sql` |
| **Leute einladen und per Code beitreten** | Einladen: `screens/InvitePeopleScreen.js` (QR-Code, Code kopieren, teilen), Beitreten: `screens/JoinGroupScreen.js` (Code tippen oder QR-Code scannen mit `components/QrScanner.js`), Code-Regeln: `logic/inviteCode.js`, Supabase: `services/inviteService.js`, SQL: `supabase/migrations/20261209130000_add_group_invites.sql` |
| **Ausgaben speichern (Supabase)** | `services/expenseService.js`, Umwandeln: `logic/expenseRows.js`, SQL: `supabase/migrations/20261209120000_add_expenses.sql` |
| **Alle Ausgaben aller Gruppen (Tab „All expenses“)** | `screens/AllExpensesScreen.js`, Filter und Summen: `logic/allExpenses.js` |
| **Verlauf aller Gruppen (Tab „Activity“)** | `screens/ActivityScreen.js`, Zeile: `components/ActivityRow.js`, Zusammenstellen: `logic/activityFeed.js` |
| **Profil: Name, Standardwährung (Tab „Profile“)** | `screens/ProfileScreen.js`, Kennzahlen: `logic/profile.js`, Speichern: `services/authService.js` (`updateProfile`) |
| **Statistik einer Gruppe (Reiter „Stats“)** | `components/StatsTab.js`, Donut: `components/DonutChart.js`, Rechnen: `logic/groupStats.js` |
| **Rechenlogik: Anteile, Salden, Settle-up** | `logic/splitAmount.js`, `logic/computeBalances.js`, `logic/settleUp.js` |
| **Beträge als „€96.00“ anzeigen** | `logic/formatMoney.js` |
| **Gemeinsamer Zustand (Gruppen, Ausgaben, Zahlungen)** | `store/ExpenseStore.js` (Context + useReducer, Folie 04 S. 38) |
| **Supabase-Verbindung** | `services/supabase.js`, Zugangsdaten in `.env` (Vorlage `.env.example`) |
| **Datenbank-Tabellen (SQL)** | Alle Dateien in `supabase/migrations/` (Reihenfolge in Abschnitt 4.9) |
| **Farben, Schriftgrößen, Abstände** | `theme/colors.js`, `theme/typography.js`, `theme/layout.js`, `theme/categories.js`, `theme/groupIcons.js` |
| **Tests** | Screens/Abläufe: `__tests__/*.test.js` · Logik: `logic/__tests__/*.test.js` · Testdaten: `logic/fixtures/mallorcaTrip.js`, `store/mockData.js` · Ersatz für Supabase in Tests: `services/__mocks__/` |
| **Anforderungen und Planung (OpenSpec)** | `openspec/config.yaml`, `openspec/changes/…`, `openspec/specs/…` |
| **Installation, Starten, Handy, Supabase-Setup** | `README.md` |
| **Liste aller Bibliotheken mit Lizenz** | `RESOURCES.md` (Pflicht laut Folie 01 S. 8) |
| **App-Store-Icon und -Beschreibung** | `STORE.md`, Icon `design/icon-final/settlup-icon-1024.png` (1024×1024) |
| **Android-Build-Einstellungen** | `android/gradle.properties` (CMake 3.31.6, Architekturen) |

---

## 3. Ordnerstruktur (Ordner `SettlUp`)

```
SettlUp/
├── App.js                  Startpunkt: Navigation, Login-Weiche, Provider
├── index.js                registriert App (Expo-Vorlage, unverändert)
├── app.json                App-Name, Paket at.fhv.settlup, Icons
├── package.json            Abhängigkeiten und npm-Befehle
├── jest.setup.js           Test-Vorbereitung
├── .env / .env.example     Supabase-URL und Key
├── README.md               Anleitung (Deutsch)
├── RESOURCES.md            Ressourcen + Lizenzen
├── STORE.md                App-Store-Beschreibung und Icon
├── AGENTS.md               Hinweise für KI-Assistenten
├── screens/                17 Bildschirme (je einer pro Figma-Screen)
├── components/             23 wiederverwendbare Bausteine
├── logic/                  reine Rechenfunktionen ohne UI (+ Tests, Testdaten)
├── store/                  gemeinsamer Zustand (Login, Gruppen, Ausgaben)
├── services/               Zugriff auf Supabase (+ Mocks für Tests)
├── theme/                  Farben, Schrift, Icons, Kategorien
├── supabase/migrations/    SQL für die Datenbank
├── __tests__/              Tests der ganzen App (Klickabläufe)
├── openspec/               Spezifikationen, Changes, Aufgabenlisten
├── .agents/skills/         OpenSpec-Befehle für den KI-Assistenten
├── assets/                 App-Icon und Splash-Bild (SettlUp-Logo)
├── design/icon-final/      App-Icon in 1024×1024 (Quelle der Icons)
└── android/                natives Android-Studio-Projekt
```

Aufbau nach Folie 03 S. 9–17 (Basic Directory Structure). Die Trennung in `screens/` und
`components/` folgt Folie 05 S. 15 (eigener `screens`-Ordner) und Folie 04 S. 37
(Container- vs. Presentational-Components): **Screens** holen Daten und reagieren auf Eingaben,
**Components** zeigen nur an, was sie als Props bekommen.

---

## 4. Jede Datei erklärt

Jede `.js`-Datei beginnt mit einem Kopfkommentar, der ihren Zweck erklärt (Regel aus Folie 01 S. 8).
Dort steht auch, welcher Figma-Screen und welche Spec dazugehören.

### 4.1 Dateien im Hauptordner

| Datei | Zweck und Inhalt |
| --- | --- |
| `App.js` | Hauptkomponente (Folie 03 S. 10). Baut die ganze Navigation mit React Navigation (Folie 04 S. 43–45): vier Tabs *Groups, Activity, All expenses, Profile* in einer schwebenden Tab-Leiste (Figma 02), im Tab Groups ein Stack Gruppenliste → Gruppendetail → Ausgabendetail, „Add expense“ als Modal ohne Tab-Leiste. Ohne Anmeldung zeigt sie stattdessen Welcome / Sign up / Sign in. Legt `AuthProvider` und `ExpenseStoreProvider` um alles. |
| `index.js` | Einstiegspunkt, registriert `App` (Folie 03 S. 13). Aus der Expo-Vorlage, nicht verändert. |
| `app.json` | App-Einstellungen (Folie 03 S. 11): Name „SettlUp“, Android-Paket `at.fhv.settlup`, Icons. |
| `package.json` | Alle Abhängigkeiten (Folie 03 S. 16) und Befehle: `npm start`, `npm run android`, `npm test`, `npm run lint:spec` (prüft OpenSpec). |
| `jest.setup.js` | Wird vor jedem Test geladen: simuliert Safe-Area und AsyncStorage, ersetzt Supabase durch die Mocks in `services/__mocks__/`, meldet vor jedem Test „Emanuel“ mit den Figma-Gruppen an. |
| `.env` | Supabase-URL und Publishable (Anon) Key. **Wird nie committet** (steht in `.gitignore`), liegt aber im Abgabe-ZIP, damit die App ohne Einrichtung mit dem Backend läuft. |
| `.env.example` | Leere Vorlage für `.env`, damit Teammitglieder wissen, was hinein muss. |
| `README.md` | Anleitung auf Deutsch: Voraussetzungen (Node, JDK 17, Android Studio, Folie 03 S. 3), Starten, Supabase einrichten, auf dem Handy installieren, Windows-Fehler mit langen Pfaden (CMake 3.31.6). |
| `STORE.md` | App-Store-Eintrag auf Englisch: Name, Kurz- und Langbeschreibung, Kategorie, Icon in 1024×1024. |
| `RESOURCES.md` | Tabelle aller Bibliotheken, Icons und Dienste mit Herkunft und Lizenz (Pflicht laut Folie 01 S. 8). |
| `AGENTS.md` | Hinweise für KI-Assistenten (Folie 03 S. 9): Projektregeln (JavaScript, Beträge in Cent, React Navigation statt Expo Router, Tests und `openspec validate` vor „fertig“). |

### 4.2 `screens/` – die Bildschirme

| Datei | Figma | Zweck und Inhalt |
| --- | --- | --- |
| `WelcomeScreen.js` | 01 | Erster Screen ohne Anmeldung: App-Icon als Logo, Slogan, Beispielkarte „Mallorca Trip“, Buttons „Get started“ (→ Sign up) und „I already have an account“ (→ Sign in). |
| `SignUpScreen.js` | 01/03-Stil | Konto anlegen: Name, E-Mail, Passwort (min. 6 Zeichen). Button erst aktiv, wenn alles passt. |
| `SignInScreen.js` | 01/03-Stil | Anmelden mit E-Mail und Passwort, Fehlermeldung „Email or password is wrong“. |
| `GroupListScreen.js` | 02 | Startseite im Tab Groups: Begrüßung, Gesamtsaldo („You get“ / „You owe“), Gruppenkarten. Lädt Gruppen aus Supabase, nach unten ziehen lädt neu, „+ New group“. |
| `NewGroupScreen.js` | 03 | Neue Gruppe: Name, eines von sechs Icons, Währung (EUR/CHF/USD/GBP), Mitglieder „You · Admin“. „Create group“ speichert in Supabase. Eingeladen wird danach in der Gruppe. |
| `GroupDetailScreen.js` | 06 | Gruppenseite: Kopf mit „Total spent“, Mitgliedern, eigenem Saldo; Reiter Expenses / Balances / Stats; Ausgabenliste nach Tagen („Today“, „Yesterday“). Button „Add expense“. Bekommt nur die `groupId` über Route-Params (Folie 05). |
| `AddExpenseScreen.js` | 11 | Neue Ausgabe Schritt 1: Gruppe, Zahler, Betrag über Ziffernfeld, Titel mit vorgeschlagener Kategorie. Auch zum Bearbeiten einer bestehenden Ausgabe. |
| `SplitExpenseScreen.js` | 16, 17, 18 | Schritt 2 „Split it“ mit drei Reitern: **Equal** (Häkchen pro Person), **Pie** (Torte), **Items** (Posten zuordnen). „Save expense“ speichert. |
| `SplitDoneScreen.js` | 19 | „Split done!“: Beleg-Karte, Anteile, wer wem wie viel schuldet. „Done“ oder „Add another expense“. |
| `ExpenseDetailScreen.js` | 07 | Detail einer Ausgabe: Betrag, Datum, Kategorie, „Paid by“, Anteile pro Person (bei Pie mit Prozent, bei Items mit Posten), Belegfoto falls vorhanden. Stift = bearbeiten, „Delete expense“ = löschen mit Rückfrage (Foto wird mitgelöscht). |
| `GroupSettingsScreen.js` | – | „Group settings“ über das Zahnrad: Admins ändern Name, Icon und Währung (nur ohne Ausgaben), entfernen Mitglieder mit Saldo 0 und löschen die Gruppe. Alle laden ein und verlassen die Gruppe mit Saldo 0, sonst „Settle up first“. Mitglieder ohne Admin-Rolle sehen „Only the admin can change …“. |
| `InvitePeopleScreen.js` | 04 | „Invite people“ aus Gruppe oder Group settings: QR-Code und 8-stelliger Join-Code („Valid for 7 days“), „Copy code“, „Share“. Admins können einen neuen Code erzeugen. |
| `JoinGroupScreen.js` | 05 | „Join group“: Code eintippen oder „Scan QR code“, Vorschau der Gruppe (Name, Icon, Mitglieder), „Join“. Ungültiger oder abgelaufener Code zeigt eine Fehlermeldung. |
| `AllSquareScreen.js` | 09 | „All square!“ mit Konfetti, sobald nach „Mark as paid“ niemand mehr etwas schuldet: Gesamtsumme, Anzahl Ausgaben und Tage. |
| `ProfileScreen.js` | 22 | Tab „Profile“: Kopf mit Pillen (Gruppen, Freunde, Mitglied seit), Name ändern, Standardwährung (vorausgewählt in New group), Language, Version, „Log out“. Ohne Notifications (keine Push-Nachrichten). |
| `ActivityScreen.js` | 20 | Tab „Activity“: was in allen Gruppen passiert ist (Ausgaben, Zahlungen, Beitritte), nach Tagen oder nach Gruppen (aufklappbar, Umschalter „By day | By group“), Chips All / Expenses / Payments / Members. Eine Ausgabe antippen öffnet das Detail im eigenen Stack des Tabs. |
| `AllExpensesScreen.js` | 21 | Tab „All expenses“: Ausgaben aller Gruppen nach Tag oder nach Gruppen (aufklappbar), Chips „All“ / pro Gruppe, Kacheln Total, Your share, Expenses (bei mehreren Währungen eine Zeile pro Währung). Antippen öffnet das Detail im eigenen Stack des Tabs. |

### 4.3 `components/` – wiederverwendbare Bausteine

Zerlegung in Bausteine nach Folie 02 S. 49 (Components) und Folie 04 S. 20–21, 29–31
(Function Components mit Props und `useState`).

| Datei | Zweck und Inhalt |
| --- | --- |
| `AuthLayout.js` | Gemeinsamer Rahmen für Sign up und Sign in: Zurück-Button, Titel, scrollt über der Tastatur, Link unten. |
| `TextField.js` | Eingabefeld mit kleiner Beschriftung darüber und optionalem Hinweis darunter (Figma 03). |
| `PrimaryButton.js` | Breiter Hauptbutton unten („Next: split €96.00“, „Save expense“). |
| `FloatingActionButton.js` | Schwebender Button „Add expense“ rechts unten (Figma 06). |
| `SegmentedControl.js` | Umschalter mit Reitern (Expenses/Balances/Stats und Equal/Pie/Items). |
| `ViewToggle.js` | Kleiner Umschalter „By day | By group“ im dunklen Kopf von Activity und All expenses. |
| `GroupSectionHeader.js` | Aufklappbarer Gruppenkopf (Icon, Name, Anzahl, Pfeil) in der Ansicht „By group“. |
| `FilterChips.js` | Waagrecht scrollbare Filter-Chips im dunklen Kopf (Activity: All/Expenses/Payments …, All expenses: eine pro Gruppe). |
| `IconPicker.js` | Auswahl der sechs Gruppen-Icons in New group und Group settings. |
| `CurrencyPicker.js` | Währungsfeld zum Aufklappen (New group, Group settings; dort gesperrt, sobald es Ausgaben gibt). `CurrencyOptions` ist die Liste allein (Profil). |
| `QrScanner.js` | Kamera im Vollbild (`expo-camera`) für „Scan QR code“ in Join group: fragt nach der Kamera-Erlaubnis und liefert den ersten gelesenen QR-Code. |
| `UndoBar.js` | Dunkle Leiste „Payment recorded · Undo“ nach „Mark as paid“ (Balances und „All square!“), 5 Sekunden sichtbar. |
| `GroupCard.js` | Karte einer Gruppe in der Liste: Icon, Name, Mitglieder, eigener Saldo in Grün/Rot/Grau in der Währung der Gruppe. Höchstens 4 Avatare, damit „6 people“ nicht in den Saldo läuft. |
| `GroupIcon.js` | Zeichnet eines der sechs Gruppen-Icons. |
| `MemberAvatar.js` | Runder Avatar mit Anfangsbuchstaben, optional überlappend. |
| `ActivityRow.js` | Eine Zeile im Tab Activity: Avatar, „Anna added Dinner at Can Paco“, „Mallorca Trip · 19:42“, rechts „−€24.00 you owe“. |
| `ExpenseRow.js` | Eine Zeile der Ausgabenliste: Kategorie-Icon, Titel, „Anna paid“, „you owe“/„you lent“/„only you“/„not involved“. Mit `groupName` (All expenses) „Mallorca Trip · Anna paid“. |
| `CategoryIcon.js` | Quadratische Kachel mit Kategorie-Icon (Essen, Einkauf, Auto …). |
| `PieSplit.js` | Tortendiagramm zum Aufteilen (Figma 17): ziehbare Griffe, Personen antippen zum Entfernen. Zeichnet mit `react-native-svg`, Ziehen mit `PanResponder`. |
| `BalancesTab.js` | Reiter „Balances“ einer Gruppe (Figma 08): Saldo pro Person mit Balken, Zahlungsvorschläge aus Settle up, „Mark as paid“ (nur Zahler oder Empfänger). |
| `StatsTab.js` | Reiter „Stats“ einer Gruppe (Figma 10): „Spending by category“ mit Donut und Legende, „Paid per person“ mit Balken, Kacheln „Per person“, „Expenses“, „Days“. Ohne Ausgaben „No expenses yet“. |
| `DonutChart.js` | Ring-Diagramm mit `react-native-svg`, ein Bogen pro Kategorie, in der Mitte „Total“ und Betrag. |
| `ItemsSplit.js` | Posten erfassen und Personen zuordnen (Figma 18), Anzeige „€62.00 of €96.00 assigned“. Antippen statt Drag-and-drop. Mülleimer in der Zeile des gewählten Postens, Hinweis „ADD AN ITEM FIRST“ / „TAP AN ITEM ABOVE“. |
| `NotFoundState.js` | „Group not found“ / „Expense not found“ mit „Go back“, wenn ein Screen eine gelöschte Gruppe oder Ausgabe öffnen soll. |
| `ErrorBoundary.js` | Fängt Render-Fehler ab und zeigt „Something went wrong“ mit „Try again“ statt eines Absturzes. Liegt in `App.js` um die ganze App. |
| `ReceiptPicker.js` | „Add receipt photo“ in Add/Edit expense: „Take photo“ oder „Choose from gallery“ (`expo-image-picker`), Vorschau mit „Replace“ und „Remove“. |
| `ReceiptViewer.js` | Belegfoto im Detail: Vorschau, Tippen öffnet Vollbild mit „Close“. Lädt über einen signierten Link (`useReceiptUrl`). |
| `useStatusBarStyle.js` | Eigener Hook: setzt die Statusleiste hell oder dunkel, sobald ein Screen sichtbar wird. |

### 4.4 `logic/` – Rechenfunktionen (ohne UI, mit Tests)

Hier steckt die eigentliche Rechenarbeit. Die Funktionen kennen weder Screens noch Supabase,
deshalb lassen sie sich mit Jest ohne Emulator testen. **Alle Beträge sind ganze Cent.**

| Datei | Zweck und Inhalt |
| --- | --- |
| `splitAmount.js` | Teilt einen Betrag auf: `splitEqual`, `splitByPercent`, `splitByItems`. Die Anteile ergeben immer genau den Gesamtbetrag, Rundungscent gehen an die Ersten (z. B. €10 durch 3 = 3,34 / 3,33 / 3,33). `shareRange` liefert kleinsten und größten Anteil für die Kopfzeile bei Equal („€3.33–€3.34“). |
| `computeBalances.js` | Saldo pro Person: bezahlt − eigene Anteile + geleistete − erhaltene Ausgleichszahlungen. Summe aller Salden = 0. |
| `settleUp.js` | Schlägt Ausgleichszahlungen vor (größter Schuldner zahlt größtem Gläubiger, höchstens n − 1 Zahlungen). Bezahlte Vorschläge speichert `services/settlementService.js`. |
| `formatMoney.js` | Cent → Text wie „€96.00“, „+€64.20“, „−€12.50“. |
| `amountInput.js` | Logik des Ziffernfelds: Tastendruck verarbeiten, Text ↔ Cent umrechnen. |
| `suggestCategory.js` | Schlägt aus dem Titel eine Kategorie vor („Dinner“ → Food). Vergleicht ganze Wörter. |
| `expenseList.js` | Ausgabenliste nach Tag gruppieren, Datumstexte, „you owe / you lent“ für die angemeldete Person. |
| `activityFeed.js` | Tab „Activity“: Einträge aus Ausgaben, Zahlungen und Beitritten (`buildActivity`), Filter, Tage, nach Gruppen (`groupActivityByGroup` über `groupSections.js`), Sätze und Beträge (`activityText`). |
| `profile.js` | Tab „Profile“: Gruppen und Freunde zählen, Namen prüfen. |
| `names.js` | Ein Limit für alle Namen (40 Zeichen) und die gemeinsame Prüfung für Personen- und Gruppennamen. |
| `errorMessages.js` | „No connection to the server …“ und „Could not …“ an einer Stelle; alle Services und `authForm.js` nutzen das. |
| `allExpenses.js` | Tab „All expenses“: Ausgaben aller Gruppen sammeln (`collectExpenses`), Filter-Chips, Summen pro Währung (`expenseTotals`), nach Gruppen (`groupExpensesByGroup` über `groupSections.js`). |
| `groupSections.js` | Gemeinsamer Helfer für die Ansicht „By group“: ein aufklappbarer Abschnitt pro Gruppe (Activity und All expenses). |
| `groupStats.js` | Reiter „Stats“: Summe und ganze Prozent pro Kategorie (`spendingByCategory`, Summe immer 100 %), bezahlt pro Person (`paidPerPerson`), Kennzahlen (`groupKeyFigures`). Nur Ausgaben, keine Ausgleichszahlungen. |
| `pieSplit.js` | Mathematik der Torte: Prozent ↔ Winkel, Griffe verschieben, Prozente ergeben immer 100. `ringSlicePath` zeichnet ein Ringstück (Torte und Donut). |
| `itemSplit.js` | Posten: Betrag einlesen („22,5“ → 2250), Personen zuordnen, prüfen ob alles zugeordnet ist. |
| `splitSummary.js` | Zeilen für „Split done!“: wer schuldet dem Zahler wie viel. |
| `authForm.js` | Prüft Sign-up/Sign-in-Eingaben und übersetzt Supabase-Fehler in verständliche Meldungen. |
| `balanceView.js` | Salden einer Gruppe (`groupBalances`, `myBalance`, `groupSettlement`), Gesamtsaldo pro Währung für die Startseite (`balanceTotals`), Reiter „Balances“ und „All square!“: Saldenzeilen mit Balkenlänge, Sätze wie „Max pays Anna“, wer „Mark as paid“ darf, ob alle quitt sind, Zahlen für „All square!“. |
| `expenseRows.js` | Wandelt Ausgaben in Supabase-Zeilen um und zurück, sortiert sie nach Gruppe. |
| `settlementRows.js` | Wandelt Ausgleichszahlungen aus Supabase in das Format der App um, sortiert nach Gruppe. |
| `inviteCode.js` | Join-Codes: 8 Zeichen ohne verwechselbare Zeichen (kein 0/O, 1/I), Eingabe säubern („7k4p-2mxq“ → „7K4P2MXQ“), Anzeige „7K4P – 2MXQ“, Text zum Teilen, Code aus einem gescannten QR-Code (`codeFromQr`). |
| `groupRows.js` | Wandelt Supabase-Zeilen (Gruppen, Mitglieder, Profile) in das Format der Screens um. |
| `groupSettings.js` | Regeln für Group settings: Admin?, Währung änderbar?, darf ein Mitglied entfernt werden / darf ich gehen (Saldo 0), Gruppenname prüfen (über `names.js`). |
| `memberColors.js` | Feste Avatar-Farbe pro Person (du = Primärfarbe, andere aus der Figma-Palette). |
| `fixtures/mallorcaTrip.js` | Testdaten „Mallorca Trip“ aus Figma 06/08, damit die Salden exakt wie in Figma herauskommen. |
| `__tests__/*.test.js` | 17 Logik-Tests: `splitAmount`, `settlement` (Salden + Settle-up), `formatMoney`, `expenses`, `expenseRows`, `unequalSplits`, `authAndGroups`, `colors` (Kontrast der Textfarben ≥ 4,5:1), `allExpenses`, `groupStats`, `activityFeed`, `profile`, `balanceView`, `inviteCode`, `groupSettings`, `emulatorFindings` (Fehler, die beim Testen im Emulator auffielen), `sharedHelpers` (Fehlermeldungen, Namen, Abschnitte, Ringstück). |

### 4.5 `store/` – gemeinsamer Zustand

Statt Zustand in jedem Screen doppelt zu halten, liegt er an einer Stelle und wird nach unten
weitergegeben („Lifting State Up“, Folie 05 S. 28–33). Umgesetzt mit Context und `useReducer`
(Folie 04 S. 38, Beispiel auf reactnative.express).

| Datei | Zweck und Inhalt |
| --- | --- |
| `AuthStore.js` | Wer ist angemeldet? Lädt beim Start die gespeicherte Session. `useAuth()` liefert `user` (mit `defaultCurrency`, `memberSince`), `signIn`, `signUp`, `signOut`, `updateProfile`. |
| `ExpenseStore.js` | Gruppen, Personen, Ausgaben und Ausgleichszahlungen für die ganze App, alles aus Supabase. Nach unten ziehen lädt neu. Hooks: `useGroups`, `useGroup`, `usePeople`, `useCurrentUser`, `useGroupsStatus`, `useExpenseActions`. |
| `mockData.js` | Beispielgruppen und -personen aus Figma 02. Nur noch für Tests. |

### 4.6 `services/` – Verbindung zu Supabase

Screens sprechen nie direkt mit Supabase, sondern nur mit diesen Dateien. So lassen sie sich in
Tests austauschen.

| Datei | Zweck und Inhalt |
| --- | --- |
| `supabase.js` | Erstellt den Supabase-Client mit URL/Key aus `.env`. Speichert die Session in AsyncStorage (Folie 04 S. 39–40) und reagiert auf `AppState` (Folie 05 S. 34). |
| `authService.js` | `getCurrentUser`, `signUp`, `signIn`, `signOut` über Supabase Auth, `updateProfile` (Name, Standardwährung). |
| `groupService.js` | `fetchGroups` (eigene Gruppen laden), `createGroup`, `updateGroup`, `removeMember`, `leaveGroup`, `deleteGroup`. |
| `expenseService.js` | `fetchExpenses` (Ausgaben der eigenen Gruppen), `saveExpense` (anlegen oder ändern), `deleteExpense`. |
| `settlementService.js` | `fetchSettlements`, `markAsPaid` (Vorschlag als bezahlt eintragen), `deleteSettlement` / `undoSettlement`. |
| `inviteService.js` | `getInviteCode`, `resetInviteCode` (nur Admin), `previewGroup` (Vorschau zum Code), `joinGroup`. Verständliche Fehlermeldungen bei ungültigem Code oder ohne Internet. |
| `receiptService.js` | Belegfotos im privaten Bucket `receipts`: `attachReceipt` (hochladen), `detachReceipt`, `removeReceiptFile`, `receiptUrl` (signierter Link, 1 Stunde). |
| `__mocks__/authService.js` | Ersatz für Tests: „Emanuel“ ist angemeldet, ohne Internet. |
| `__mocks__/groupService.js` | Ersatz für Tests: liefert die Figma-Gruppen. |
| `__mocks__/expenseService.js`, `__mocks__/settlementService.js`, `__mocks__/inviteService.js` | Ersatz für Tests: speichern Ausgaben, Zahlungen und Join-Codes nur im Speicher, ohne Internet. |

### 4.7 `theme/` – Aussehen

| Datei | Zweck und Inhalt |
| --- | --- |
| `colors.js` | Farbpalette aus Figma (dunkelblauer Kopf `#312E81`, Primär `#4F46E5` …) und `amountColor` (grün/rot/grau für Salden). Für Text gibt es dunklere Varianten (`positiveText`, `negativeText`, `textSubtle`), die auf Weiß mindestens 4,5:1 Kontrast haben; die hellen Farben bleiben für Icons und Flächen. |
| `typography.js` | Schriftgrößen/-gewichte, Abstände (`spacing`), Eckenradien (`radius`). |
| `layout.js` | Maße der schwebenden Tab-Leiste, damit nichts darunter verschwindet. |
| `categories.js` | Ausgaben-Kategorien mit Name, Icon und Farbe. |
| `groupIcons.js` | Die sechs Gruppen-Icons (Sonne, Haus, Berg, Leute, Ticket, Auto) und die vier Währungen. |

Layouts in den Screens nutzen Flexbox in `StyleSheet` (Folie 03 S. 27–32, css-tricks.com Flexbox-Guide).

### 4.8 `__tests__/` – Tests der ganzen App

Diese Tests rendern `App.js` und klicken sich durch, wie ein Mensch es täte.

| Datei | Prüft |
| --- | --- |
| `App.test.js` | Tabs, Gruppenliste → Detail, Modal „Add expense“. |
| `Auth.test.js` | Welcome, Registrieren, Anmelden, falsches Passwort, Abmelden. |
| `Groups.test.js` | Gruppen laden, leere Liste, neue Gruppe anlegen. |
| `Expenses.test.js` | Ausgabe anlegen, gleich aufteilen, Detail, bearbeiten, löschen. |
| `UnequalSplits.test.js` | Pie, Items (auch Posten anlegen/löschen und Hinweistext), „Split done!“. |
| `ExpenseStorage.test.js` | Ausgaben werden gespeichert, neu geladen und gelöscht. |
| `Balances.test.js` | Reiter Balances, Settle up, „Mark as paid“, „All square!“. |
| `GroupInvites.test.js` | Invite people, Code kopieren und teilen, Join group mit gültigem und ungültigem Code, QR-Code scannen. |
| `GroupCard.test.js` | Gruppenkarte mit 6 Personen: 4 Avatare, Saldo bleibt lesbar. |
| `GroupSettings.test.js` | Name, Icon, Währung ändern, Mitglied entfernen, Gruppe verlassen und löschen, Hinweis für Nicht-Admins. |
| `ReceiptPhotos.test.js` | Belegfoto aufnehmen, auswählen, ersetzen, entfernen und anzeigen. |
| `Activity.test.js`, `AllExpenses.test.js`, `Statistics.test.js`, `Profile.test.js` | Die Tabs Activity, All expenses, Profile und der Reiter Stats. |
| `ReviewFixes.test.js` | Fixes aus dem Review: keine Glocke und keine Scan-Karte, Einladen aus der Gruppe, Titel max. 60 Zeichen, „not found“-Screens, Error Boundary. |

Ausführen mit `npm test` (33 Testdateien, 312 Tests).

### 4.9 `supabase/migrations/` – Datenbank

Einmal im Supabase-Dashboard unter **SQL Editor → New query → einfügen → Run** ausführen, in dieser Reihenfolge:

| Datei | Inhalt |
| --- | --- |
| `20261129120000_add_auth.sql` | Tabelle `profiles` (Name, E-Mail, Währung, Sprache) zu jedem Konto, wird bei Registrierung automatisch angelegt; Zugriffsregeln (RLS). |
| `20261129130000_add_groups.sql` | Tabellen `groups` und `group_members`, Funktion zum Anlegen einer Gruppe mit dir als Admin, Zugriffsregeln: man sieht nur eigene Gruppen. |
| `20261209120000_add_expenses.sql` | Tabelle `expenses` mit Anteilen pro Person, Prüffunktion (Anteile = Betrag), Zugriffsregeln: nur Mitglieder der Gruppe. |
| `20261209130000_add_group_invites.sql` | Join-Code pro Gruppe (7 Tage gültig), Funktionen `get_invite_code`, `reset_invite_code`, `preview_group_by_code`, `join_group_with_code`. |
| `20261209140000_add_settlements.sql` | Funktionen `mark_as_paid` und `undo_settlement` für Ausgleichszahlungen. |
| `20261215120000_add_group_management.sql` | Status `left`, Funktionen `update_group`, `remove_member`, `leave_group`, `delete_group`; prüft Admin-Rolle und Saldo 0 auf dem Server. |
| `20261215130000_add_receipt_photos.sql` | Spalte `expenses.receipt_path`, privater Storage-Bucket `receipts`, nur Mitglieder der Gruppe dürfen Fotos sehen und ändern. |
| `20261215140000_add_delete_settlement.sql` | Funktion `delete_settlement`: Zahler, Empfänger oder wer die Zahlung eingetragen hat, kann sie jederzeit löschen (Tab Activity). |

### 4.10 `openspec/` – Planung und Anforderungen

Jedes Feature wurde zuerst als „Change“ beschrieben und erst dann programmiert.

| Pfad | Inhalt |
| --- | --- |
| `config.yaml` | Projektkontext und Regeln für alle Specs (Deutsch/Englisch, Figma-Bezug, Kursregeln). |
| `changes/<name>/proposal.md` | Warum und was ändert sich, welche Figma-Screens. |
| `changes/<name>/design.md` | Wie wird es technisch gebaut. |
| `changes/<name>/specs/…/spec.md` | Anforderungen mit Szenarien (WHEN/THEN), die die Tests prüfen. |
| `changes/<name>/tasks.md` | Aufgabenliste mit Häkchen. |
| `changes/archive/` | Alle 22 abgeschlossenen Changes, von `2026-11-28-add-app-shell` bis `2026-12-17-scan-qr-and-polish`. |
| `specs/` | Gültige Anforderungen nach dem Archivieren (14): `activity`, `all-expenses`, `app-shell`, `auth`, `balances-settlement`, `expense-splitting`, `expenses`, `group-balances`, `group-invites`, `group-management`, `group-statistics`, `groups`, `profile`, `receipt-photos`. |

Offene Changes: keine. Prüfen mit `openspec validate --all --strict`.

### 4.11 Weitere Ordner

| Pfad | Inhalt |
| --- | --- |
| `.agents/skills/openspec-*` | Befehle für den KI-Assistenten (propose, apply, archive …), von OpenSpec erzeugt. |
| `android/` | Natives Projekt für Android Studio (Folie 03 S. 17), von Expo erzeugt. Claude hat nur `android/gradle.properties` angepasst: `android.cmakeVersion=3.31.6` (Windows-Fix für lange Pfade) und `reactNativeArchitectures=arm64-v8a,x86_64` (schnellerer Build). |
| `assets/` | App-Icon und Splash-Bild mit dem SettlUp-Logo (Quelle `design/icon-final/`), eingebunden über `app.json`. |

---

## 5. Wie die Teile zusammenspielen

```
Screen (screens/)  ──zeigt an mit──▶  Components (components/) + Theme (theme/)
     │
     │ liest/ändert Zustand
     ▼
Store (store/)  ──rechnet mit──▶  Logik (logic/)
     │
     │ lädt/speichert
     ▼
Service (services/)  ──▶  Supabase (Tabellen aus supabase/migrations/)
```

Beispiel „Neue Gruppe“: `NewGroupScreen` → `ExpenseStore` → `groupService.createGroup` →
Supabase-Tabelle `groups`; die Antwort wandelt `logic/groupRows.js` um, `GroupListScreen` zeigt sie
mit `GroupCard` an.

---

## 6. Nicht von Claude

- `Mobile_Anwendungsentwicklung/Slides/*` – Kursfolien
- `SettlUp-App-Concept.docx`, `SettlUp-Intermediate-with-QA.pptx` – euer Konzept und die Präsentation
- `index.js`, der Großteil von `android/` – Expo-Vorlage bzw. von Expo erzeugt
- `.agents/skills/` – von OpenSpec erzeugt

---

## 7. Hinweis zur Abgabe

Für die Abgabe als ZIP: `node_modules` und die Build-Ordner (`android/app/build`, `android/build`, `android/.gradle`, `.expo`) weglassen.
`.env` kommt mit ins ZIP, weil das Backend laut Abgabe funktionieren muss. Sie enthält nur die
Supabase-URL und den Publishable (Anon) Key. Die Daten schützen die Zugriffsregeln (RLS) in Supabase.
App-Store-Icon und -Beschreibung stehen in `STORE.md`.

---

Ergänzung aus externen Quellen: Supabase (supabase.com/docs), OpenSpec (openspec.dev), Jest und
React Native Testing Library sowie `react-native-svg` kommen in den Folien und Links nicht vor.
Ihre Beschreibung hier stammt aus deren eigener Dokumentation und aus dem Projektcode.
