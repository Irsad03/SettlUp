/**
 * allExpenses.js
 * Tab „All expenses“ (Figma 21): Ausgaben aller Gruppen in einer Liste, Filter nach Gruppe
 * und die Kacheln „Total“, „Your share“, „Expenses“. Reine Funktionen, ohne UI.
 * Die Tag-Gruppierung übernimmt groupExpensesByDay aus expenseList.js.
 * improve-lists-and-invites: groupExpensesByGroup für die Ansicht „By group“.
 * Spec: openspec/specs/all-expenses/spec.md
 */
import { sortNewestFirst } from './expenseList';

export const LIST_VIEWS = [
  { value: 'day', label: 'By day' },
  { value: 'group', label: 'By group' },
];

/**
 * Chips über der Liste: „All“ und eine pro Gruppe, in der Reihenfolge von „Your groups“.
 * @returns {{ id: string | null, label: string }[]}
 */
export function filterChips(groups) {
  return [{ id: null, label: 'All' }, ...groups.map((g) => ({ id: g.id, label: g.name }))];
}

/**
 * Alle Ausgaben (oder nur die einer Gruppe), jede ergänzt um groupId, groupName und currency.
 * @param {object[]} groups Gruppen aus dem ExpenseStore
 * @param {string | null} [groupId] null = alle Gruppen
 */
export function collectExpenses(groups, groupId = null) {
  const result = [];
  for (const group of groups) {
    if (groupId && group.id !== groupId) continue;
    for (const expense of group.expenses ?? []) {
      result.push({
        ...expense,
        groupId: group.id,
        groupName: group.name,
        currency: group.currency ?? 'EUR',
      });
    }
  }
  return result;
}

function sumByCurrency(expenses, valueOf) {
  const sums = new Map();
  for (const expense of expenses) {
    sums.set(expense.currency, (sums.get(expense.currency) ?? 0) + valueOf(expense));
  }
  return [...sums.entries()]
    .map(([currency, cents]) => ({ currency, cents }))
    .sort((a, b) => b.cents - a.cents);
}

/**
 * Kacheln „Total“, „Your share“, „Expenses“. Beträge pro Währung, größte zuerst; verschiedene
 * Währungen werden nie zusammengezählt. Bei „Your share“ fallen Währungen mit 0 weg, solange
 * danach noch eine übrig bleibt.
 * @returns {{ count: number, total: {currency, cents}[], myShare: {currency, cents}[] }}
 */
export function expenseTotals(expenses, userId) {
  const total = sumByCurrency(expenses, (e) => e.amountCents);
  const shares = sumByCurrency(expenses, (e) => e.shares?.[userId] ?? 0);
  const nonZero = shares.filter((s) => s.cents !== 0);
  return {
    count: expenses.length,
    total,
    myShare: nonZero.length > 0 ? nonZero : shares.slice(0, 1),
  };
}

/**
 * Ansicht „By group“: ein Abschnitt pro Gruppe mit Ausgaben, in der Reihenfolge von
 * „Your groups“. Offene Gruppen listen ihre Ausgaben neueste zuerst, geschlossene keine.
 * @param {object[]} expenses aus collectExpenses (mit groupId)
 * @param {object[]} groups Gruppen aus dem ExpenseStore (Reihenfolge, Name, Icon)
 * @param {Record<string, boolean>} open welche Gruppen aufgeklappt sind
 * @returns {{ groupId, title, icon, count, open, data: object[] }[]}
 */
export function groupExpensesByGroup(expenses, groups, open = {}) {
  const sections = [];
  for (const group of groups) {
    const own = expenses.filter((e) => e.groupId === group.id);
    if (own.length === 0) continue;
    const isOpen = !!open[group.id];
    sections.push({
      groupId: group.id,
      title: group.name,
      icon: group.icon,
      count: own.length,
      open: isOpen,
      data: isOpen ? sortNewestFirst(own) : [],
    });
  }
  return sections;
}
