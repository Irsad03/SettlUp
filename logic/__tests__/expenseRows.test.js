/**
 * expenseRows.test.js
 * Umwandeln der Ausgaben zwischen der Supabase-Tabelle `expenses` und der App
 * (Change add-expense-storage), mit Beispielwerten aus Figma 06/07/17/18.
 */
import { expenseFromRow, expenseToRow, expensesByGroup } from '../expenseRows';
import { splitByItems, splitByPercent } from '../splitAmount';

const dinnerRow = {
  id: 'e1',
  group_id: 'mallorca',
  title: 'Dinner at Can Paco',
  amount_cents: 9600,
  paid_by: 'anna',
  spent_at: '2026-06-14',
  category: 'food',
  split_mode: 'equal',
  shares: { you: 2400, anna: 2400, lisa: 2400, max: 2400 },
  percents: null,
  items: null,
  created_by: 'anna',
  created_at: '2026-06-14T19:42:00Z',
};

describe('expenseFromRow', () => {
  test('equal split from Figma 07', () => {
    expect(expenseFromRow(dinnerRow)).toEqual({
      id: 'e1',
      title: 'Dinner at Can Paco',
      amountCents: 9600,
      paidBy: 'anna',
      spentAt: '2026-06-14',
      category: 'food',
      splitMode: 'equal',
      shares: { you: 2400, anna: 2400, lisa: 2400, max: 2400 },
      createdBy: 'anna',
      createdAt: Date.parse('2026-06-14T19:42:00Z'),
    });
  });

  test('pie split keeps the percents (Airbnb Palma 40/20/20/20)', () => {
    const percents = { lisa: 40, you: 20, anna: 20, max: 20 };
    const expense = expenseFromRow({
      ...dinnerRow,
      title: 'Airbnb Palma',
      amount_cents: 62000,
      paid_by: 'lisa',
      split_mode: 'pie',
      percents,
      shares: splitByPercent(62000, percents),
    });
    expect(expense.percents).toEqual(percents);
    expect(expense.shares).toEqual({ lisa: 24800, you: 12400, anna: 12400, max: 12400 });
  });

  test('items split keeps the items', () => {
    const items = [
      { name: '2x Paella', amountCents: 3800, assignedTo: ['you', 'anna'] },
      { name: '4x Sangria', amountCents: 2400, assignedTo: ['you', 'anna', 'lisa', 'max'] },
    ];
    const expense = expenseFromRow({
      ...dinnerRow,
      amount_cents: 6200,
      split_mode: 'items',
      items,
      shares: splitByItems(items),
    });
    expect(expense.items).toEqual(items);
    expect(expense.percents).toBeUndefined();
    expect(expense.shares).toEqual({ you: 2500, anna: 2500, lisa: 600, max: 600 });
  });

  test('missing category becomes Other, timestamp is cut to the date', () => {
    const expense = expenseFromRow({ ...dinnerRow, category: null, spent_at: '2026-06-14T00:00:00' });
    expect(expense.category).toBe('other');
    expect(expense.spentAt).toBe('2026-06-14');
  });
});

describe('expensesByGroup', () => {
  test('groups without expenses get an empty list', () => {
    const result = expensesByGroup([dinnerRow], ['mallorca', 'wg']);
    expect(result.mallorca).toHaveLength(1);
    expect(result.wg).toEqual([]);
  });
});

describe('expenseToRow', () => {
  const expense = expenseFromRow(dinnerRow);

  test('columns for Dinner at Can Paco', () => {
    expect(expenseToRow('mallorca', { ...expense, title: ' Dinner at Can Paco ' })).toEqual({
      group_id: 'mallorca',
      title: 'Dinner at Can Paco',
      amount_cents: 9600,
      paid_by: 'anna',
      spent_at: '2026-06-14',
      category: 'food',
      split_mode: 'equal',
      shares: { you: 2400, anna: 2400, lisa: 2400, max: 2400 },
      percents: null,
      items: null,
    });
  });

  test('pie keeps percents, a switch back to equal clears them', () => {
    const percents = { you: 25, anna: 25, lisa: 25, max: 25 };
    expect(expenseToRow('mallorca', { ...expense, splitMode: 'pie', percents }).percents).toEqual(
      percents,
    );
    expect(expenseToRow('mallorca', { ...expense, percents }).percents).toBeNull();
  });

  test('round trip keeps the expense', () => {
    const row = expenseToRow('mallorca', expense);
    const back = expenseFromRow({ ...row, id: 'e1', created_by: 'anna', created_at: dinnerRow.created_at });
    expect(back).toEqual(expense);
  });
});
