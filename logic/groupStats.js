/**
 * groupStats.js
 * Reiter „Stats“ einer Gruppe (Figma 10): Ausgaben nach Kategorie mit Prozent, bezahlt pro
 * Person und die Kennzahlen „Per person“, „Expenses“, „Days“. Reine Funktionen, ohne UI.
 * Nur Ausgaben zählen, keine Ausgleichszahlungen. Alle Beträge in ganzen Cent.
 * Spec: openspec/specs/group-statistics/spec.md
 */

/**
 * Ganze Prozent, die genau 100 ergeben (Methode der größten Reste).
 * @param {number[]} values nicht negative Beträge
 * @returns {number[]} Prozent in derselben Reihenfolge
 */
export function wholePercents(values) {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (total <= 0) return values.map(() => 0);
  const exact = values.map((v) => (v * 100) / total);
  const result = exact.map(Math.floor);
  let missing = 100 - result.reduce((sum, v) => sum + v, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (const { index } of byRemainder) {
    if (missing <= 0) break;
    result[index] += 1;
    missing -= 1;
  }
  return result;
}

/**
 * Summe pro Kategorie, größte zuerst, mit ganzen Prozent (Summe 100).
 * @returns {{ category: string, cents: number, percent: number }[]}
 */
export function spendingByCategory(expenses) {
  const sums = new Map();
  for (const expense of expenses) {
    const category = expense.category ?? 'other';
    sums.set(category, (sums.get(category) ?? 0) + expense.amountCents);
  }
  const list = [...sums.entries()]
    .map(([category, cents]) => ({ category, cents }))
    .filter((entry) => entry.cents > 0)
    .sort((a, b) => b.cents - a.cents);
  const percents = wholePercents(list.map((entry) => entry.cents));
  return list.map((entry, i) => ({ ...entry, percent: percents[i] }));
}

/**
 * Was jede Person in der Gruppe bezahlt hat: alle aktiven Mitglieder (auch mit 0) und
 * Zahler, die nicht mehr Mitglied sind. Größte zuerst, bei Gleichstand Mitglieder-Reihenfolge.
 * @returns {{ userId: string, cents: number }[]}
 */
export function paidPerPerson(group) {
  const order = [...(group.members ?? [])];
  const paid = new Map(order.map((id) => [id, 0]));
  for (const expense of group.expenses ?? []) {
    if (!paid.has(expense.paidBy)) order.push(expense.paidBy);
    paid.set(expense.paidBy, (paid.get(expense.paidBy) ?? 0) + expense.amountCents);
  }
  return order
    .map((userId, index) => ({ userId, cents: paid.get(userId), index }))
    .sort((a, b) => b.cents - a.cents || a.index - b.index)
    .map(({ userId, cents }) => ({ userId, cents }));
}

function dayNumber(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}

/**
 * Kennzahlen der Kacheln. Per person = Summe ÷ aktive Mitglieder (gerundet),
 * Days = erster bis letzter Ausgabentag, beide mitgezählt.
 * @returns {{ totalCents: number, perPersonCents: number, count: number, days: number }}
 */
export function groupKeyFigures(group) {
  const expenses = group.expenses ?? [];
  const totalCents = expenses.reduce((sum, e) => sum + e.amountCents, 0);
  const memberCount = (group.members ?? []).length;
  const perPersonCents = memberCount > 0 ? Math.round(totalCents / memberCount) : 0;
  let days = 0;
  if (expenses.length > 0) {
    const numbers = expenses.map((e) => dayNumber(e.spentAt));
    days = Math.max(...numbers) - Math.min(...numbers) + 1;
  }
  return { totalCents, perPersonCents, count: expenses.length, days };
}
