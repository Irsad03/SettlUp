# Design: add-expense-storage

## Context
Motivation: siehe proposal.md. Heute hält `store/ExpenseStore.js` die Ausgaben im Reducer; die
Aktionen `addExpense`, `updateExpense`, `deleteExpense` sind synchron. Gruppen kommen schon aus
Supabase (`services/groupService.js`, `logic/groupRows.js`), RLS mit `is_group_member()` gibt es
seit add-groups. Eine Ausgabe sieht in der App so aus (siehe `logic/fixtures/mallorcaTrip.js`):
`{ id, title, amountCents, paidBy, spentAt: 'YYYY-MM-DD', category, splitMode, shares: { userId: cents },
percents?, items? }`. Alle Screens und `logic/` arbeiten mit diesem Format.

## Goals / Non-Goals

**Goals:**
- Ausgaben speichern, ändern, löschen und laden über Supabase, mit RLS nur für Mitglieder.
- Das App-Format der Ausgaben bleibt gleich, damit Screens und `logic/` unverändert bleiben.
- Die bestehende Tabelle und ihre Daten bleiben unverändert nutzbar.

**Non-Goals:**
- Ausgleichszahlungen: Die Tabelle `settlements` gibt es im Team-Projekt schon (3 Zeilen); sie wird mit dem Balances-Change angeschlossen.
- Realtime-Abos, Offline-Warteschlange, optimistische Updates.
- Belegfotos (Supabase Storage) – eigener Change.

## Decisions

### 1. Bestehende Tabelle `expenses` nutzen, Anteile als JSON
- Im Team-Projekt gibt es `expenses` schon (11 Ausgaben): `id`, `group_id`, `title`, `paid_by`,
  `amount_cents`, `spent_at date`, `category`, `split_mode`, `shares jsonb` (`{ userId: Cent }`),
  `percents jsonb`, `items jsonb`, `created_by` (Default `auth.uid()`), `created_at`.
  Das ist fast genau das App-Format. Wir übernehmen die Tabelle unverändert.
- Zuerst geplant war eine eigene Tabelle `expense_shares` mit einer Zeile pro Anteil. Verworfen,
  weil die Tabelle mit Daten schon existiert und zwei Strukturen nebeneinander das Team verwirren.
  Nachteil: Summen pro Person (Stats, Activity) rechnet die App aus `shares` statt SQL.
- Die Migration legt `expenses` nur an, wenn sie fehlt (für neue Supabase-Projekte), mit genau
  diesen Spalten.

### 2. Schreiben direkt in die Tabelle, Prüfung per Trigger, Zugriff per RLS
- Eine Ausgabe ist eine Zeile; insert/update/delete sind damit schon atomar. Eine eigene
  Funktion wie `create_group` braucht es nicht.
- Trigger `check_expense` (before insert or update, security definer): Betrag > 0, Titel nicht
  leer, Split-Art bekannt, Anteile ganze Cent >= 0 und Summe = Betrag, Zahler und alle Personen
  in `shares` sind aktive Mitglieder. Alte Zeilen prüft er nur, wenn sie geändert werden.
- RLS-Policies für select/insert/update/delete über `is_group_member(group_id)`. Policies,
  die das Team schon angelegt hat, bleiben stehen; die Migration zeigt am Ende alle Policies an,
  damit man eine zu offene (z. B. `true`) erkennt.
- Annahme: Jedes aktive Mitglied darf jede Ausgabe der Gruppe ändern oder löschen (Figma 07 zeigt
  den Stift ohne Einschränkung). Lässt sich später auf „nur wer sie angelegt hat“ einschränken.

### 3. Umwandeln in `logic/expenseRows.js`
- Reine Funktionen `expenseFromRow(row)`, `expensesByGroup(rows, groupIds)` und
  `expenseToRow(groupId, expense)`, wie `groupRows.js`. Sie wandeln snake_case ↔ camelCase,
  fehlende Kategorie → `other` und leeren `percents`/`items`, wenn die Split-Art wechselt.

### 4. `services/expenseService.js` und Mock
- `fetchExpenses(groupIds)` (eine Abfrage, sortiert nach `spent_at`, `created_at`),
  `saveExpense(groupId, expense, existingId)` (insert oder update, gibt die Zeile zurück),
  `deleteExpense(expenseId)`.
- Fehler wie in `groupService.js`: Netzwerkfehler → „No connection to the server. Check your internet.“
- `services/__mocks__/expenseService.js` liefert die Mallorca-Ausgaben, damit die Screen-Tests
  ohne Server laufen.

### 5. Store: erst Server, dann Zustand
- `reloadGroups` lädt Gruppen und danach deren Ausgaben; der Reducer übernimmt die Ausgaben vom
  Server statt die alten im Speicher zu behalten.
- `addExpense`, `updateExpense`, `deleteExpense` werden `async`: sie warten auf den Server und
  ändern den Zustand erst danach mit der zurückgegebenen Zeile. Kein optimistisches Update, damit
  bei einem Fehler nichts Falsches angezeigt wird (Spec „Saving can fail safely“).
- `SplitExpenseScreen` und `ExpenseDetailScreen` halten einen `saving`- bzw. `deleting`-State:
  Button gesperrt mit Ladeanzeige („Saving…“, „Deleting…“); bei Fehler bleibt der Screen offen
  und zeigt die Meldung. Im Detail scrollt die Ansicht dann ans Ende, damit Meldung und Button
  zusammen sichtbar sind.

## Risks / Trade-offs
- [RLS-Fehler lässt Fremde Ausgaben sehen] → Im Supabase-Projekt mit den Rollen eines Mitglieds
  und eines Nichtmitglieds geprüft (Transaktion mit Rollback); Test im Emulator mit zwei Konten
  folgt, sobald Beitreten möglich ist.
- [Zwei Personen ändern dieselbe Ausgabe gleichzeitig] → Wer zuletzt speichert, gewinnt. Für eine
  Freundesgruppe vertretbar.
- [Andere sehen Änderungen erst nach dem Neuladen] → Nach unten ziehen lädt neu; Realtime kann ein
  späterer Change ergänzen.
- [Bestehende Tests erwarten synchrone Aktionen] → Tests auf `await`/`waitFor` umstellen und den
  Mock-Service nutzen.
- [Eine Policy des Teams erlaubt mehr als „nur Mitglieder“] → Policies sind Oder-verknüpft, unsere
  schränken nichts ein. Die Migration listet am Ende alle Policies; eine zu offene im Team klären.
- [Ein Teamkollege schreibt schon mit eigenem Code in `expenses`] → Der Trigger lehnt nur
  ungültige Ausgaben ab (Summe falsch, Nichtmitglied). Vor dem Ausführen im Team Bescheid geben.

## Migration Plan
1. `supabase/migrations/…_add_expenses.sql` einmal im Supabase SQL Editor ausführen (braucht die
   beiden bisherigen Migrationen). Das Skript ist wiederholbar (`if not exists`, `drop policy if exists`).
   Im Team-Projekt am 09.12.2026 ausgeführt: Die vier Policies gab es dort schon, neu kam nur der
   Trigger `check_expense` dazu; alle 11 vorhandenen Ausgaben erfüllen seine Prüfungen.
2. Die 11 vorhandenen Ausgaben bleiben, wie sie sind; die App zeigt sie, sobald man Mitglied der Gruppe ist.
3. Rückweg: `drop trigger check_expense on public.expenses;` und die vier Policies „Members … expenses“ löschen; die Tabelle bleibt.
