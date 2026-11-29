/**
 * splitSummary.js
 * Zeilen für „Split done!“ (Figma 19): wer nach dieser Ausgabe wem wie viel schuldet.
 * Spec: openspec/changes/add-unequal-splits/specs/expense-splitting/spec.md
 */

/**
 * @returns {{ debtor: string, creditor: string, cents: number }[]} in Gruppenreihenfolge
 */
export function debtsFromExpense(expense, memberOrder) {
  return memberOrder
    .filter((id) => id !== expense.paidBy && (expense.shares[id] ?? 0) > 0)
    .map((id) => ({ debtor: id, creditor: expense.paidBy, cents: expense.shares[id] }));
}

/** Anzahl der Personen mit einem Anteil > 0 */
export function participantCount(expense) {
  return Object.values(expense.shares).filter((cents) => cents > 0).length;
}
