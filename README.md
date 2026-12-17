# SettlUp

Ausgaben in Gruppen teilen und mit möglichst wenigen Zahlungen ausgleichen.
React Native + Expo (JavaScript), Backend Supabase, Spec-Driven Development mit OpenSpec.
Kursprojekt Mobile App Development, FHV WS2026/27.

## Funktionen

- Registrieren, anmelden, angemeldet bleiben (Supabase Auth)
- Gruppen anlegen, per Code oder QR-Code beitreten, Gruppe bearbeiten (Name, Icon, Währung),
  Mitglieder entfernen, Gruppe verlassen oder löschen
- Ausgaben erfassen mit Kategorie-Vorschlag, gleich, per Tortendiagramm (Pie) oder nach Posten (Items) aufteilen
- Belegfoto mit Kamera oder aus der Galerie, privat in Supabase Storage
- Salden pro Gruppe, „Settle up“ mit möglichst wenigen Zahlungen
- Alle Ausgaben und Aktivitäts-Feed (nach Tag oder nach Gruppe aufklappbar), Statistik-Tab

Nicht umgesetzt (Konzept „Could“): mehrere Währungen pro Ausgabe, Erinnerungen.

## Für die Bewertung (Abgabe-ZIP)

- Die `.env` liegt im ZIP. Sie enthält die Supabase-URL und den Publishable (Anon) Key, damit die App
  ohne eigenes Supabase-Projekt direkt mit unserem Backend läuft. Die Daten schützen die
  Zugriffsregeln (Row Level Security). Im Git-Repo ist die `.env` nicht.
- Nicht im ZIP: `node_modules` und die Build-Ordner. Deshalb zuerst `npm install`, dann wie unter
  „Starten“ beschrieben bauen.
- Ein neues Konto lässt sich in der App über „Get started“ anlegen.
- App-Store-Icon und -Beschreibung: `STORE.md`. Ressourcen und Lizenzen: `RESOURCES.md`.

## Voraussetzungen (einmal pro Laptop)

Quelle: docs.expo.dev/workflow/android-studio-emulator, Kursfolien 03_HandsOnPt1 S. 3.

1. **Node LTS**, mindestens 22.20.0 (für OpenSpec). Prüfen: `node --version`
2. **JDK 17**: Windows `choco install -y microsoft-openjdk17`, macOS `brew install --cask zulu@17`
3. **Android Studio** mit Setup-Wizard „Standard“ (Windows: „Android Virtual Device“ anhaken)
4. **SDK Manager** (Settings → Languages & Frameworks → Android SDK): „Android SDK Platform 36“,
   unter SDK Tools „Android SDK Build-Tools“ und „Android Emulator“
5. **ANDROID_HOME** setzen
   - Windows: `%LOCALAPPDATA%\Android\Sdk`, dazu `%LOCALAPPDATA%\Android\Sdk\platform-tools` in den Path
   - macOS: `$HOME/Library/Android/sdk`, dazu `$ANDROID_HOME/emulator` und `$ANDROID_HOME/platform-tools`
   - Prüfen: `adb --version`
6. **Emulator**: Device Manager → „+“ → Pixel → System-Image → Finish → Play
7. **OpenSpec**: `npm install -g @fission-ai/openspec@latest`

## Starten

```bash
npm install          # einmal nach dem Klonen
npm test             # Logik-Tests (Split, Salden, Settle-up)
npm run android      # Development Build bauen und im laufenden Emulator starten
npm start            # nur den Dev-Server starten, wenn die App schon installiert ist
```

Der erste `npm run android` dauert lange (Gradle-Build). Danach reicht meist `npm start`.
Neu bauen muss man nur, wenn eine Bibliothek mit nativem Code dazukommt.

## Supabase (Login, Gruppen und Ausgaben)

1. `.env.example` nach `.env` kopieren und URL und Publishable key aus dem Supabase-Dashboard
   eintragen (Project Settings → API). `.env` wird nie committet.
2. Im Supabase-Dashboard **SQL Editor → New query**, nacheinander den Inhalt dieser Dateien
   einfügen und **Run** drücken (nur einmal pro Projekt, mehrfach ausführen schadet nicht):
   - `supabase/migrations/20261129120000_add_auth.sql`
   - `supabase/migrations/20261129130000_add_groups.sql`
   - `supabase/migrations/20261209120000_add_expenses.sql`
   - `supabase/migrations/20261209130000_add_group_invites.sql`
   - `supabase/migrations/20261209140000_add_settlements.sql`
   - `supabase/migrations/20261215120000_add_group_management.sql`
   - `supabase/migrations/20261215130000_add_receipt_photos.sql` (legt auch den privaten Bucket `receipts` an)
   - `supabase/migrations/20261215140000_add_delete_settlement.sql`
3. Zum Testen einfacher: **Authentication → Sign In / Providers → Email → „Confirm email“ aus**.
   Sonst muss jede neue Person erst den Link in der Bestätigungs-Mail öffnen.
4. Nach einer Änderung an `.env` den Dev-Server neu starten (`npm start`).

## Auf dem eigenen Handy installieren

1. Am Handy Entwickleroptionen aktivieren (7× auf „Build-Nummer“ tippen), dann **USB-Debugging** an
2. Handy per USB anschließen, Zugriff erlauben, prüfen mit `adb devices`
3. `npm run android -- --device` und das Handy auswählen

Ergänzung aus externen Quellen: Diese Variante braucht den Dev-Server am Laptop. Eine App, die
ohne Laptop läuft (JavaScript im APK gebündelt), baut ihr mit
`npx expo run:android --variant release --device`.

## In Android Studio öffnen

Das Android-Studio-Projekt liegt fest im Ordner `android/` (eingecheckt). Programmiert wird in
VS Code (JavaScript), gebaut und gestartet in Android Studio (Folie 03 S. 4).

1. Einmal im Projektordner `npm install` (Android Studio braucht `node_modules` für den Gradle-Build)
2. Android Studio → File → Open → `SettlUp\android` wählen
3. Gradle-Sync abwarten, oben dein Handy oder den Emulator wählen, ▶ Run
4. Im Projektordner `npm start` laufen lassen: Der Debug-Build lädt das JavaScript vom Laptop

Ergänzung aus externen Quellen: Warum nur `android/`? Dort liegt das Gradle-Projekt. JavaScript,
`package.json` und `openspec/` sind für Android Studio kein Android-Code. So ist es bei jeder
React-Native-App.

**Windows: Pfad zu lang** (`ninja: error: mkdir(CMakeFiles/rnscreens.dir/…): No such file or directory`
oder „Filename longer than 260 characters“). Ursache: Das Standard-CMake 3.22.1 bringt Ninja 1.10.2 mit,
das keine Pfade über 260 Zeichen kann. Fix laut Expo-Doku (https://docs.expo.dev/troubleshooting/windows-long-paths/),
einmal pro Windows-PC:

1. PowerShell **als Administrator** öffnen und lange Pfade einschalten, danach PC neu starten:
   ```
   New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force
   ```
2. Android Studio → Settings → Languages & Frameworks → Android SDK → SDK Tools →
   „Show Package Details“ anhaken → unter CMake **3.31.6** auswählen → Apply (enthält Ninja 1.12.1).
3. Nichts weiter: `android/gradle.properties` enthält schon `android.cmakeVersion=3.31.6`.
4. Alte Caches löschen und neu bauen:
   ```
   rmdir /s /q android\app\.cxx
   rmdir /s /q android\app\build
   rmdir /s /q android\build
   cd android && gradlew --stop && cd ..
   npm run android
   ```

`subst` hilft nicht, weil Node den echten Pfad auflöst. Notlösung, falls es trotzdem scheitert:
Projekt nach `C:\dev\SettlUp` verschieben und Schritt 4 wiederholen.

**Nach jedem `git pull` oder neuen Paketen:** erst `npm install`, dann in Android Studio
File → Sync Project with Gradle Files, dann ▶ Run.

**Fehler „Can't find ViewManager …“ oder „… could not be found“:** Die App auf dem Gerät kennt ein
natives Modul noch nicht. Android Studio schließen, dann im Projektordner:

```
rmdir /s /q android\build
rmdir /s /q android\app\build
npm run android
```

Wichtig: Kommt eine Bibliothek mit nativem Code dazu, reicht meist `npm install` und ein Neubau in
Android Studio (▶ Run), weil Autolinking sie findet. `npx expo prebuild --platform android` nur ausführen, wenn
die Bibliothek ein Config-Plugin in `app.json` braucht (z. B. Kamera-Rechte). **Achtung:** prebuild setzt
`android/gradle.properties` zurück. Danach diese zwei Zeilen wieder eintragen:
`reactNativeArchitectures=arm64-v8a,x86_64` und `android.cmakeVersion=3.31.6`.
`--clean` erzeugt den ganzen Ordner neu und nur nutzen, wenn ihr von Hand nichts in `android/` geändert habt.

## Spec-Driven mit OpenSpec

Jede Funktion ist ein Change in `openspec/changes/<name>/` (proposal, specs, design, tasks).
Nach dem Archivieren stehen die Anforderungen in `openspec/specs/`. Stand 15.12.: alle Changes
archiviert (`openspec/changes/archive/`), 14 Specs in `openspec/specs/`.

```bash
openspec list                 # offene Changes
openspec validate --all       # Struktur prüfen
openspec view                 # Übersicht
```

In Claude Code: `/openspec-propose "…"`, dann „Apply the <name> change“, dann „Archive the <name> change“.
Projektregeln für alle Changes stehen in `openspec/config.yaml`.

## Ordner

| Ordner | Inhalt |
| --- | --- |
| `screens/` | ein Screen pro Datei (GroupListScreen, AddExpenseScreen, …) |
| `components/` | wiederverwendbare Komponenten (GroupCard, BalanceItem, …) |
| `logic/` | reine Rechenlogik ohne UI, mit Tests |
| `services/` | Supabase-Zugriff |
| `store/` | globaler Zustand |
| `theme/` | Farben und Typografie aus Figma |
| `openspec/` | Specs und Changes |

## Regeln (Kursfolie 01 S. 8)

camelCase, Komponenten groß geschrieben, Header-Kommentar in jeder Komponentendatei,
jede Ressource mit Lizenz in `RESOURCES.md`. Abgabe-Zip ohne `node_modules`.
