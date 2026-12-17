// Balances und All square: Zeilen, Texte, Zahlen
import { computeBalances } from './computeBalances';
import { settleUp } from './settleUp';

const DAY = 86400000;

// Salden und Zahlungsvorschläge
export function groupSettlement(group) {
  const balances = computeBalances(group.expenses ?? [], group.settlements ?? [], group.members ?? []);
  return { balances, payments: settleUp(balances) };
}

// Saldenzeilen mit Balken, höchster zuerst
export function balanceRows(balances, members, people, currentUserId) {
  const ids = members.filter((id) => id in balances);
  const largest = Math.max(0, ...ids.map((id) => Math.abs(balances[id])));
  return ids
    .map((id) => ({
      id,
      name: id === currentUserId ? 'You' : people[id]?.name ?? 'Member',
      color: people[id]?.color,
      cents: balances[id],
      barPercent: largest === 0 ? 0 : Math.round((Math.abs(balances[id]) / largest) * 100),
    }))
    .sort((a, b) => b.cents - a.cents);
}

// „Max pays Anna“, „Lisa pays you“
export function paymentLabel(payment, people, currentUserId) {
  const name = (id, subject) => {
    if (id === currentUserId) return subject ? 'You' : 'you';
    return people[id]?.name ?? 'Member';
  };
  const verb = payment.from === currentUserId ? 'pay' : 'pays';
  return `${name(payment.from, true)} ${verb} ${name(payment.to, false)}`;
}

// nur Zahler und Empfänger dürfen „Mark as paid“
export function canMarkAsPaid(payment, currentUserId) {
  return payment.from === currentUserId || payment.to === currentUserId;
}

// niemand schuldet etwas
export function isAllSquare(balances) {
  return Object.values(balances).every((cents) => cents === 0);
}

// Zahlen für „All square!“
export function allSquareSummary(group, today = new Date()) {
  const settlements = group.settlements ?? [];
  const settledCents = settlements.reduce((sum, s) => sum + s.amountCents, 0);
  const dates = (group.expenses ?? []).map((e) => Date.parse(`${e.spentAt}T00:00:00Z`)).filter(Number.isFinite);
  const start = dates.length > 0 ? Math.min(...dates) : null;
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = start === null ? 1 : Math.max(1, Math.round((todayUtc - start) / DAY) + 1);
  return { payments: settlements.length, settledCents, days };
}
