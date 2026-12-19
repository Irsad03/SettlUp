// „Split done!“: wer wem wie viel schuldet

// Schulden in Gruppenreihenfolge
export function debtsFromExpense(expense, memberOrder) {
  return memberOrder
    .filter((id) => id !== expense.paidBy && (expense.shares[id] ?? 0) > 0)
    .map((id) => ({ debtor: id, creditor: expense.paidBy, cents: expense.shares[id] }));
}

// Personen mit Anteil > 0
export function participantCount(expense) {
  return Object.values(expense.shares).filter((cents) => cents > 0).length;
}

// Zahler und Personen mit Anteil, die nicht mehr in der Gruppe sind
export function formerParticipants(expense, members) {
  const ids = new Set([expense.paidBy, ...Object.keys(expense.shares)]);
  return [...ids].filter((id) => !members.includes(id));
}
