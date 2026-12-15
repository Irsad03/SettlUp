/**
 * balanceView.js
 * Daten für den Reiter „Balances“ (Figma 08) und „All square!“ (Figma 09), Change
 * add-balances-screen: Zeilen mit Balken, Texte der Zahlungen, wer „Mark as paid“ sieht und die
 * Zahlen für den Abschluss-Screen. Reine Funktionen, alles in ganzen Cent.
 * Spec: openspec/changes/add-balances-screen/specs/group-balances/spec.md
 */
import { computeBalances } from './computeBalances';
import { settleUp } from './settleUp';

const DAY = 86400000;

/** Salden und Zahlungsvorschläge einer Gruppe. */
export function groupSettlement(group) {
  const balances = computeBalances(group.expenses ?? [], group.settlements ?? [], group.members ?? []);
  return { balances, payments: settleUp(balances) };
}

/**
 * Zeilen für die Saldenliste, höchster Saldo zuerst. `barPercent` ist der Anteil am größten
 * Betrag (0–100); Mitglieder ohne Saldo haben keinen Balken.
 */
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

/** „Max pays Anna“, „Lisa pays you“, „You pay Anna“. */
export function paymentLabel(payment, people, currentUserId) {
  const name = (id, subject) => {
    if (id === currentUserId) return subject ? 'You' : 'you';
    return people[id]?.name ?? 'Member';
  };
  const verb = payment.from === currentUserId ? 'pay' : 'pays';
  return `${name(payment.from, true)} ${verb} ${name(payment.to, false)}`;
}

/** Nur Zahler und Empfänger dürfen „Mark as paid“ tippen. */
export function canMarkAsPaid(payment, currentUserId) {
  return payment.from === currentUserId || payment.to === currentUserId;
}

/** Niemand schuldet etwas. */
export function isAllSquare(balances) {
  return Object.values(balances).every((cents) => cents === 0);
}

/**
 * Zahlen für „All square!“: Anzahl Zahlungen, Summe und Tage von der ersten Ausgabe bis heute,
 * beide Tage mitgezählt wie im Stats-Tab (fix-emulator-findings).
 */
export function allSquareSummary(group, today = new Date()) {
  const settlements = group.settlements ?? [];
  const settledCents = settlements.reduce((sum, s) => sum + s.amountCents, 0);
  const dates = (group.expenses ?? []).map((e) => Date.parse(`${e.spentAt}T00:00:00Z`)).filter(Number.isFinite);
  const start = dates.length > 0 ? Math.min(...dates) : null;
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = start === null ? 1 : Math.max(1, Math.round((todayUtc - start) / DAY) + 1);
  return { payments: settlements.length, settledCents, days };
}
