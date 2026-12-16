// Ausgaben ↔ Supabase-Zeilen

// DB-Zeile → Ausgabe
export function expenseFromRow(row) {
  const expense = {
    id: row.id,
    title: row.title,
    amountCents: row.amount_cents,
    paidBy: row.paid_by,
    spentAt: String(row.spent_at).slice(0, 10),
    category: row.category ?? 'other',
    splitMode: row.split_mode ?? 'equal',
    shares: { ...(row.shares ?? {}) },
    createdBy: row.created_by,
    createdAt: row.created_at ? Date.parse(row.created_at) : 0,
  };
  if (expense.splitMode === 'pie' && row.percents) expense.percents = row.percents;
  if (expense.splitMode === 'items' && Array.isArray(row.items)) expense.items = row.items;
  if (row.receipt_path) expense.receiptPath = row.receipt_path;
  return expense;
}

// Ausgaben pro Gruppe
export function expensesByGroup(rows, groupIds = []) {
  const result = Object.fromEntries(groupIds.map((id) => [id, []]));
  for (const row of rows) {
    (result[row.group_id] ??= []).push(expenseFromRow(row));
  }
  return result;
}

// Ausgabe → DB-Zeile
export function expenseToRow(groupId, expense) {
  const splitMode = expense.splitMode ?? 'equal';
  return {
    group_id: groupId,
    title: expense.title.trim(),
    amount_cents: expense.amountCents,
    paid_by: expense.paidBy,
    spent_at: expense.spentAt,
    category: expense.category ?? 'other',
    split_mode: splitMode,
    shares: { ...expense.shares },
    percents: splitMode === 'pie' ? expense.percents ?? null : null,
    items: splitMode === 'items' ? expense.items ?? null : null,
  };
}
