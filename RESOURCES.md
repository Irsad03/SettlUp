# Ressourcen und Lizenzen

Kursfolie 01 S. 8: Alle verwendeten Ressourcen mit Herkunft und Lizenz auflisten.

| Ressource | Verwendung | Quelle | Lizenz |
| --- | --- | --- | --- |
| Expo SDK 58 (expo, expo-dev-client, expo-status-bar) | App-Framework, Development Build | https://expo.dev | MIT |
| React 19 / React Native 0.88 | UI | https://reactnative.dev | MIT |
| React Navigation 7 (native, bottom-tabs, native-stack) | Tabs, Stacks, Modals | https://reactnavigation.org | MIT |
| react-native-screens, react-native-safe-area-context | Native Screens, Safe Area | https://github.com/software-mansion/react-native-screens, https://github.com/AppAndFlow/react-native-safe-area-context | MIT |
| @expo/vector-icons (Feather Icons) | Icons in Tab-Leiste und Karten | https://icons.expo.fyi, https://feathericons.com | MIT |
| @expo/vector-icons (Material Design Icons) | Kategorie-Icons der Ausgaben (Besteck, Einkaufswagen, Auto, Bett, Ticket), Gruppen-Icons Ticket und Auto, Logo | https://pictogrammers.com/library/mdi/ | Apache 2.0 |
| react-native-svg 15 | Tortendiagramm im Pie-Split (Figma 17) | https://github.com/software-mansion/react-native-svg | MIT |
| @supabase/supabase-js 2 | Login und Datenbank (Supabase Auth, Postgres) | https://github.com/supabase/supabase-js | MIT |
| @react-native-async-storage/async-storage 2 | Angemeldet bleiben (Session auf dem Gerät) | https://github.com/react-native-async-storage/async-storage | MIT |
| react-native-url-polyfill 4 | URL-Unterstützung für supabase-js | https://github.com/charpeni/react-native-url-polyfill | MIT |
| react-native-qrcode-svg 6 | QR-Code mit dem Join-Code auf Invite people (Figma 04) | https://github.com/Expensify/react-native-qrcode-svg | MIT |
| expo-camera | Kamera zum Scannen des QR-Codes in Join group (scan-qr-and-polish) | https://docs.expo.dev/versions/v58.0.0/sdk/camera/ | MIT |
| expo-image-picker | Belegfoto mit Kamera oder aus der Galerie (add-receipt-photos) | https://docs.expo.dev/versions/latest/sdk/imagepicker/ | MIT |
| expo-clipboard | „Copy code“ auf Invite people (Figma 04) | https://docs.expo.dev/versions/latest/sdk/clipboard/ | MIT |
| Supabase | Backend (Auth, Postgres) | https://supabase.com | Dienst, Free Plan |
| Farben und Layout | Design | Figma „SplitSmart – Prototype“, eigenes Team-Design | eigenes Werk |
| Testing Library (React Native) | Navigationstests | https://callstack.github.io/react-native-testing-library | MIT |
| Jest, jest-expo | Tests | https://jestjs.io | MIT |
| OpenSpec | Spec-Driven Development | https://openspec.dev | MIT |
| App-Icon (`assets/icon.png`, `android-icon-*.png`, `favicon.png`; Quelle `design/icon-final/`) | Geteiltes „S“ in Weiß, Koralle, Mint | KI-generiert mit Recraft (recraft.ai, Modell recraftv4.1), Free-Plan | Recraft Free-Plan: Bild gehört Recraft, nur persönliche, nicht kommerzielle Nutzung, öffentlich in der Recraft-Galerie (recraft.ai/terms Abschnitt 7.1, recraft.ai/pricing FAQ, Stand 17.12.2026). Für das Studienprojekt erlaubt; vor einer echten Store-Veröffentlichung neu mit bezahltem Plan erzeugen (volle Rechte, Abschnitt 7.2) oder selbst zeichnen. |
| Splash-Icon `assets/splash-icon.png` (Kopie von `design/icon-final/settlup-icon-1024.png`) | Splash-Screen beim App-Start, Hintergrund `#1F114D` | KI-generiert mit Recraft (wie App-Icon) | wie App-Icon |
| expo-splash-screen | Splash-Screen konfigurieren (Config-Plugin in `app.json`) | https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/ | MIT |
| expo-font | Lädt die Icon-Schriften von @expo/vector-icons | https://docs.expo.dev/versions/v58.0.0/sdk/font/ | MIT |
| expo-asset | Lädt die Bilder und Schriften der App | https://docs.expo.dev/versions/v58.0.0/sdk/asset/ | MIT |

App-Store-Icon (1024×1024) und App-Store-Beschreibung: siehe `APP_STORE_DESCRIPTION_AND_ICON.md`.
