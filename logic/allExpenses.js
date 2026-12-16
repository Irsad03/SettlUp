// All expenses: Ausgaben aller Gruppen, Filter, Kacheln
import { sortNewestFirst } from './expenseList';

export const LIST_VIEWS = [
  { value: 'day', label: 'By day' },
  { value: 'group', label: 'By group' },
];

// Chips: All und eine pro Gruppe
export function filterChips(groups) {
  return [{ id: null, label: 'All' }, ...groups.map((g) => ({ id: g.id, label: g.name }))];
}

// Ausgaben aller Gruppen (oder einer) mit Gruppenname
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

// Kacheln Total, Your share, Expenses (pro Währung)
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

// Ansicht „By group“: ein Abschnitt pro Gruppe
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
