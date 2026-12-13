/**
 * settlementRows.js
 * Wandelt Ausgleichszahlungen zwischen Supabase und dem Format der Logik um
 * (Change add-balances-screen). Tabelle `settlements`: from_user, to_user, amount_cents,
 * created_by, created_at. App: `{ id, from, to, amountCents, createdBy, createdAt }`, wie
 * computeBalances und settleUp sie seit add-settle-up-engine erwarten.
 * Spec: openspec/changes/add-balances-screen/specs/group-balances/spec.md
 */

/** @param {object} row Zeile aus `from('settlements').select('*')` oder `mark_as_paid` */
export function settlementFromRow(row) {
  return {
    id: row.id,
    from: row.from_user,
    to: row.to_user,
    amountCents: row.amount_cents,
    createdBy: row.created_by ?? null,
    createdAt: row.created_at ?? null,
  };
}

/** Zahlungen mehrerer Gruppen: `{ [groupId]: settlement[] }`, jede Gruppe aus `groupIds` ist dabei. */
export function settlementsByGroup(rows, groupIds = []) {
  const result = Object.fromEntries(groupIds.map((id) => [id, []]));
  for (const row of rows) {
    (result[row.group_id] ??= []).push(settlementFromRow(row));
  }
  return result;
}
