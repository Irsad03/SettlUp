# SettlUp

Ausgaben in Gruppen teilen und mit möglichst wenigen Zahlungen ausgleichen.
React Native + Expo (JavaScript), Backend: Supabase.

Kursprojekt Mobile App Development
Team: Esma Canbaz, Emanuel Peter, Irsad Celik, Ali Kilci

## App starten

Voraussetzungen:

- Node.js 22.13 oder neuer (LTS)
- JDK 17
- Android Studio mit Android SDK Platform 37, `ANDROID_HOME` ist gesetzt
- laufender Emulator oder Android-Handy mit USB-Debugging

Im Projektordner:

```bash
npm install
npm run android      # baut die App, installiert sie und startet den Dev-Server
```

Der erste Build dauert mehrere Minuten. Ist die App schon installiert, reicht `npm start`.
Auf einem angeschlossenen Handy: `npm run android -- --device`.

Tests: `npm test`

## Supabase (Backend)

**Es ist nichts einzurichten.** Das Backend läuft online, und die Zugangsdaten liegen als `.env` im
Abgabe-ZIP. Ein neues Konto lässt sich in der App über „Get started“ anlegen, ohne Bestätigungs-Mail.

- Die `.env` enthält nur die Supabase-URL und den öffentlichen Anon Key. Die Daten sind durch
  Zugriffsregeln (Row Level Security) geschützt: Jede Person sieht nur ihre eigenen Gruppen.
- Die `.env` ist nicht im Git-Repo. Wer das Repo klont, kopiert `.env.example` nach `.env` und trägt
  beide Werte ein.
- Nur für ein eigenes Supabase-Projekt: alle Dateien aus `supabase/migrations/` der Reihe nach im
  SQL Editor ausführen und unter Authentication → Email „Confirm email“ ausschalten.

## Besonderheiten

- **Kein Expo Go:** Die App läuft als Development Build (`npm run android`).
- **Internet nötig:** Login, Gruppen und Ausgaben kommen direkt aus Supabase.
- **QR-Code scannen** geht am besten mit einem echten Handy. Im Emulator kann man den
  8-stelligen Code eintippen.
- **Zum Testen mit mehreren Personen** zwei Konten anlegen und das zweite über „Join group“ einladen..

## Weitere Dokumente

- `APP_STORE_DESCRIPTION_AND_ICON.md`: App Definition Statement, App-Store-Beschreibung und Icon
- `RESOURCES.md`: Ressourcen und Lizenzen
- `DATEIUEBERSICHT.md`: Ordner und Dateien
