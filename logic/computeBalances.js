// Saldo pro Mitglied in Cent: bezahlt − Anteil ± Ausgleichszahlungen

// Ergebnis: memberId → Saldo, Summe immer 0
export function computeBalances(expenses, settlements = [], memberIds = []) {
  const balances = {};
  const add = (memberId, cents) => {
    balances[memberId] = (balances[memberId] ?? 0) + cents;
  };

  memberIds.forEach((memberId) => add(memberId, 0));

  for (const expense of expenses) {
    const shareSum = Object.values(expense.shares).reduce((sum, cents) => sum + cents, 0);
    if (shareSum !== expense.amountCents) {
      throw new Error(`shares (${shareSum}) do not add up to the amount (${expense.amountCents})`);
    }
    add(expense.paidBy, expense.amountCents);
    for (const [memberId, cents] of Object.entries(expense.shares)) {
      add(memberId, -cents);
    }
  }

  for (const settlement of settlements) {
    add(settlement.from, settlement.amountCents);
    add(settlement.to, -settlement.amountCents);
  }

  return balances;
}
