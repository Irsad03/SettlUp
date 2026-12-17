// Settle up: wenigste Zahlungen, Mark as paid

// Saldo → Zahlungsvorschläge
export function settleUp(balances) {
  const entries = Object.entries(balances);
  const total = entries.reduce((sum, [, cents]) => sum + cents, 0);
  if (total !== 0) {
    throw new Error(`balances must add up to zero, got ${total}`);
  }

  // stabile Sortierung bei Gleichstand
  const creditors = entries
    .filter(([, cents]) => cents > 0)
    .map(([memberId, cents]) => ({ memberId, cents }));
  const debtors = entries
    .filter(([, cents]) => cents < 0)
    .map(([memberId, cents]) => ({ memberId, cents: -cents }));

  const payments = [];
  while (creditors.length > 0 && debtors.length > 0) {
    creditors.sort((a, b) => b.cents - a.cents);
    debtors.sort((a, b) => b.cents - a.cents);
    const creditor = creditors[0];
    const debtor = debtors[0];
    const amountCents = Math.min(creditor.cents, debtor.cents);

    payments.push({ from: debtor.memberId, to: creditor.memberId, amountCents });
    creditor.cents -= amountCents;
    debtor.cents -= amountCents;
    if (creditor.cents === 0) creditors.shift();
    if (debtor.cents === 0) debtors.shift();
  }
  return payments;
}

// Zahlung als Settlement verbuchen
export function markAsPaid(settlements, payment, paidAt = new Date()) {
  if (!Number.isInteger(payment.amountCents) || payment.amountCents <= 0) {
    throw new Error('payment amount must be a positive integer');
  }
  return [...settlements, { ...payment, paidAt: paidAt.toISOString() }];
}
