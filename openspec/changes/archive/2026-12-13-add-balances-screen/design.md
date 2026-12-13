# Design: add-balances-screen

## Context
Motivation und Umfang: siehe proposal.md.
- Logik (add-settle-up-engine): `computeBalances(expenses, settlements, memberIds)` gibt
  `{ userId: cents }`, `settleUp(balances)` gibt `[{ from, to, amountCents }]` (größter Schuldner
  an größten Gläubiger, höchstens n−1 Zahlungen), `markAsPaid` hängt eine Zahlung an.
- Supabase: Tabelle `settlements` (id, group_id, from_user, to_user, amount_cents, created_at)
  existiert mit RLS und nur der Policy „Members read settlements“. Drei Zeilen für
  „Mallorca Trip“ (Testdaten des Teams). Kein Trigger, keine Schreib-Policy.
- App: `ExpenseStore` übernimmt `settlements` nur aus dem alten Zustand; aus Supabase wird
  nichts geladen. `myBalance` rechnet sie aber schon mit ein. `GroupDetailScreen` zeigt für
  „Balances“ und „Stats“ nur einen Hinweis.

## Goals / Non-Goals

**Goals:**
- Salden und Vorschläge immer aus Ausgaben + gespeicherten Zahlungen berechnen, nie speichern.
- Schreiben nur über Funktionen auf dem Server, mit denselben Regeln wie in der App.
- Alles in ganzen Cent.

**Non-Goals:**
- Stats-Reiter, Zahlungen bearbeiten, freie Zahlungen außerhalb der Vorschläge.
- Teilzahlungen (eine Karte wird immer ganz bezahlt).
- Push-Benachrichtigungen an die anderen Mitglieder.

## Decisions

### 1. Zahlungen über zwei Funktionen schreiben (security definer)
- `mark_as_paid(p_group_id, p_from, p_to, p_amount_cents)`: Aufrufer ist `p_from` oder `p_to`;
  beide sind aktive Mitglieder; `p_from <> p_to`; Betrag > 0. Speichert mit
  `created_by = auth.uid()` und gibt die Zeile zurück.
- `undo_settlement(p_id)`: nur `created_by = auth.uid()` und `created_at > now() - 5 min`.
- Neue Spalte `created_by uuid references profiles` (alte Zeilen bleiben `null` und sind damit
  nicht rückgängig zu machen).
- Alternative verworfen: Insert-/Delete-Policies auf der Tabelle. Die Regel „nur Zahler oder
  Empfänger“ ginge per Policy, die 5-Minuten-Grenze und klare Fehlermeldungen sind in einer
  Funktion einfacher und passen zu `create_group` und `join_group_with_code`.
- Der Server prüft nicht, ob der Betrag dem Vorschlag entspricht (dafür müsste er die Salden
  rechnen). Die App schickt nur vorgeschlagene Beträge; ein falscher Betrag verschiebt nur Salden
  innerhalb der Gruppe und ist für alle sichtbar.

### 2. Laden und Store
- `services/settlementService.js`: `fetchSettlements(groupIds)`, `markAsPaid(groupId, payment)`,
  `undoSettlement(id)`; Fehlermeldungen wie in `expenseService.js`.
- `logic/settlementRows.js`: `settlementFromRow` → `{ id, from, to, amountCents, createdAt,
  createdBy }`, `settlementsByGroup`.
- `reloadGroups` lädt Ausgaben und Zahlungen parallel; der Reducer bekommt `settlements` im
  `loaded`-Action, neue Actions `addSettlement` und `removeSettlement`.
- Nach „Mark as paid“ wartet die App auf den Server (kein optimistisches Update), damit die
  Salden nie etwas zeigen, das nicht gespeichert ist. Der Button zeigt solange „Saving…“.

### 3. Anzeige
- `components/BalancesTab.js` im `GroupDetailScreen` statt des Hinweises. Reihenfolge der
  Mitglieder: höchster Saldo zuerst (wie Figma 08).
- `logic/balanceView.js` (rein, getestet): `balanceRows(balances, people, currentUserId)` mit
  Balkenbreite in Prozent vom größten Betrag; `paymentLabel(payment, people, me)` („Lisa pays
  you“); `canMarkAsPaid(payment, me)`; `isAllSquare(balances)`; `allSquareSummary(group,
  today)` → `{ payments, settledCents, days }`.
- „Undo“: kleiner Balken unten im Reiter für 5 Sekunden, ohne Bibliothek (`setTimeout`).
- `screens/AllSquareScreen.js` (Figma 09) als Full-Screen-Modal; Konfetti als ein paar farbige
  `View`s an festen Positionen, keine Animation-Bibliothek. Geöffnet, wenn nach `markAsPaid` die
  Salden alle 0 sind. „Share with the group“ über `Share` aus React Native.
- „Days“: ganze Tage vom Datum der ersten Ausgabe bis heute, mindestens 1.

## Risks / Trade-offs
- [Zwei Personen tippen gleichzeitig „Mark as paid“ auf dieselbe Karte] → Beide Zahlungen
  werden gespeichert, die Salden kippen ins Gegenteil und schlagen eine Rückzahlung vor. Selten,
  weil nur Zahler und Empfänger den Button haben; der zweite kann mit „Undo“ zurücknehmen.
- [Testdaten des Teams in `settlements`] → Werden ab jetzt in Mallorca Trip mitgerechnet, so wie
  `logic/fixtures/mallorcaTrip.js` es vorsieht (Salden laut Figma 08).
- [Alte Zahlungen ohne `created_by`] → können nicht rückgängig gemacht werden; das ist gewollt.

## Migration Plan
1. `supabase/migrations/20261209140000_add_settlements.sql` ausführen (wiederholbar).
2. Kein neuer Build nötig (keine nativen Bibliotheken).
3. Rückweg: Funktionen löschen; die Spalte kann bleiben.
