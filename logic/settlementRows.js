// Ausgleichszahlungen ↔ Supabase-Zeilen

// DB-Zeile → Zahlung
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

// Zahlungen pro Gruppe
export function settlementsByGroup(rows, groupIds = []) {
  const result = Object.fromEntries(groupIds.map((id) => [id, []]));
  for (const row of rows) {
    (result[row.group_id] ??= []).push(settlementFromRow(row));
  }
  return result;
}
