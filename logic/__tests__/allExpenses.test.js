/**
 * allExpenses.test.js
 * Logik des Tabs „All expenses“ (Figma 21): Liste über alle Gruppen, Filter, Summen.
 * Spec: openspec/specs/all-expenses/spec.md
 */
import {
  collectExpenses,
  expenseTotals,
  filterChips,
  groupExpensesByGroup,
} from '../allExpenses';
import { paidByText } from '../expenseList';

const mallorca = {
  id: 'mallorca',
  name: 'Mallorca Trip',
  currency: 'EUR',
  expenses: [
    { id: 'dinner', title: 'Dinner at Can Paco', amountCents: 9600, paidBy: 'anna', spentAt: '2026-06-14', shares: { you: 2400, anna: 2400, lisa: 2400, max: 2400 } },
    { id: 'groceries', title: 'Groceries Mercadona', amountCents: 5840, paidBy: 'you', spentAt: '2026-06-13', shares: { you: 1460, anna: 1460, lisa: 1460, max: 1460 } },
  ],
};
const wg = {
  id: 'wg',
  name: 'WG Dornbirn',
  currency: 'EUR',
  expenses: [
    { id: 'cleaning', title: 'Cleaning supplies', amountCents: 1800, paidBy: 'jonas', spentAt: '2026-06-14', shares: { you: 600, jonas: 600, sara: 600 } },
  ],
};
const zurich = {
  id: 'zurich',
  name: 'Zürich',
  currency: 'CHF',
  expenses: [
    { id: 'fondue', title: 'Fondue', amountCents: 8000, paidBy: 'anna', spentAt: '2026-06-10', shares: { anna: 8000 } },
  ],
};

describe('collectExpenses', () => {
  test('Expenses from two groups', () => {
    const list = collectExpenses([mallorca, wg]);
    expect(list.map((e) => e.id)).toEqual(['dinner', 'groceries', 'cleaning']);
    expect(list[2]).toMatchObject({ groupId: 'wg', groupName: 'WG Dornbirn', currency: 'EUR' });
  });

  test('Only Mallorca Trip', () => {
    expect(collectExpenses([mallorca, wg], 'mallorca').map((e) => e.id)).toEqual(['dinner', 'groceries']);
  });

  test('No expenses yet', () => {
    expect(collectExpenses([{ id: 'x', name: 'X', expenses: [] }])).toEqual([]);
  });
});

describe('expenseTotals', () => {
  test('Totals of Mallorca Trip', () => {
    expect(expenseTotals(collectExpenses([mallorca]), 'you')).toEqual({
      count: 2,
      total: [{ currency: 'EUR', cents: 15440 }],
      myShare: [{ currency: 'EUR', cents: 3860 }],
    });
  });

  test('Two currencies are never added', () => {
    const totals = expenseTotals(collectExpenses([mallorca, wg, zurich]), 'you');
    expect(totals.count).toBe(4);
    expect(totals.total).toEqual([
      { currency: 'EUR', cents: 17240 },
      { currency: 'CHF', cents: 8000 },
    ]);
    expect(totals.myShare).toEqual([{ currency: 'EUR', cents: 4460 }]);
  });

  test('Not involved anywhere shows a single zero', () => {
    expect(expenseTotals(collectExpenses([zurich]), 'you').myShare).toEqual([{ currency: 'CHF', cents: 0 }]);
  });

  test('No expenses', () => {
    expect(expenseTotals([], 'you')).toEqual({ count: 0, total: [], myShare: [] });
  });
});

test('filterChips: All first, then the groups in order', () => {
  expect(filterChips([mallorca, wg])).toEqual([
    { id: null, label: 'All' },
    { id: 'mallorca', label: 'Mallorca Trip' },
    { id: 'wg', label: 'WG Dornbirn' },
  ]);
});

test('paidByText: unknown person falls back to "Someone paid"', () => {
  expect(paidByText({ paidBy: 'ghost' }, 'you', {})).toBe('Someone paid');
  expect(paidByText({ paidBy: 'you' }, 'you', {})).toBe('You paid');
  expect(paidByText({ paidBy: 'anna' }, 'you', { anna: { name: 'Anna' } })).toBe('Anna paid');
});

describe('groupExpensesByGroup (improve-lists-and-invites)', () => {
  const groups = [mallorca, wg, { id: 'empty', name: 'Empty', expenses: [] }];
  const list = collectExpenses(groups);

  test('one closed section per group with expenses, in the order of Your groups', () => {
    const sections = groupExpensesByGroup(list, groups);
    expect(sections.map((x) => [x.title, x.count, x.open, x.data.length])).toEqual([
      ['Mallorca Trip', 2, false, 0],
      ['WG Dornbirn', 1, false, 0],
    ]);
  });

  test('an open group lists its expenses newest first', () => {
    const reversed = [...list].reverse();
    const [first] = groupExpensesByGroup(reversed, groups, { mallorca: true });
    expect(first.open).toBe(true);
    expect(first.data.map((e) => e.id)).toEqual(['dinner', 'groceries']);
  });
});
