/**
 * groupStats.test.js
 * Rechenlogik des Reiters „Stats“ (Figma 10) mit den Testdaten von Mallorca Trip.
 * Spec: openspec/specs/group-statistics/spec.md
 */
import { groupKeyFigures, paidPerPerson, spendingByCategory, wholePercents } from '../groupStats';
import { expenses, members } from '../fixtures/mallorcaTrip';

const mallorca = { members, expenses };

describe('spendingByCategory', () => {
  test('Categories of Mallorca Trip', () => {
    expect(spendingByCategory(expenses)).toEqual([
      { category: 'accommodation', cents: 62000, percent: 50 },
      { category: 'activities', cents: 24000, percent: 19 },
      { category: 'transport', cents: 21000, percent: 17 },
      { category: 'food', cents: 12020, percent: 9 },
      { category: 'groceries', cents: 5840, percent: 5 },
    ]);
  });

  test('Only one category', () => {
    const food = [
      { amountCents: 1000, category: 'food' },
      { amountCents: 500, category: 'food' },
    ];
    expect(spendingByCategory(food)).toEqual([{ category: 'food', cents: 1500, percent: 100 }]);
  });

  test('No category counts as other, no expenses gives an empty list', () => {
    expect(spendingByCategory([{ amountCents: 100 }])).toEqual([
      { category: 'other', cents: 100, percent: 100 },
    ]);
    expect(spendingByCategory([])).toEqual([]);
  });
});

describe('wholePercents', () => {
  test('always adds up to 100', () => {
    expect(wholePercents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(wholePercents([1, 1, 1]).reduce((a, b) => a + b)).toBe(100);
    expect(wholePercents([999, 1])).toEqual([100, 0]);
  });

  test('nothing spent gives zeros', () => {
    expect(wholePercents([0, 0])).toEqual([0, 0]);
  });
});

describe('paidPerPerson', () => {
  test('Payers of Mallorca Trip', () => {
    expect(paidPerPerson(mallorca)).toEqual([
      { userId: 'lisa', cents: 62000 },
      { userId: 'anna', cents: 33600 },
      { userId: 'you', cents: 26840 },
      { userId: 'max', cents: 2420 },
    ]);
  });

  test('Members who paid nothing are listed with 0', () => {
    const group = { members: ['you', 'anna'], expenses: [{ paidBy: 'anna', amountCents: 500 }] };
    expect(paidPerPerson(group)).toEqual([
      { userId: 'anna', cents: 500 },
      { userId: 'you', cents: 0 },
    ]);
  });

  test('A payer who left the group is still listed', () => {
    const group = { members: ['you'], expenses: [{ paidBy: 'ghost', amountCents: 700 }] };
    expect(paidPerPerson(group)).toEqual([
      { userId: 'ghost', cents: 700 },
      { userId: 'you', cents: 0 },
    ]);
  });
});

describe('groupKeyFigures', () => {
  test('Key figures of Mallorca Trip', () => {
    expect(groupKeyFigures(mallorca)).toEqual({
      totalCents: 124860,
      perPersonCents: 31215,
      count: 6,
      days: 3,
    });
  });

  test('One day and a month boundary', () => {
    const one = { members: ['a'], expenses: [{ amountCents: 100, spentAt: '2026-06-30' }] };
    expect(groupKeyFigures(one).days).toBe(1);
    const two = {
      members: ['a', 'b', 'c'],
      expenses: [
        { amountCents: 100, spentAt: '2026-06-30' },
        { amountCents: 100, spentAt: '2026-07-02' },
      ],
    };
    expect(groupKeyFigures(two)).toEqual({ totalCents: 200, perPersonCents: 67, count: 2, days: 3 });
  });

  test('No expenses', () => {
    expect(groupKeyFigures({ members: ['a'], expenses: [] })).toEqual({
      totalCents: 0,
      perPersonCents: 0,
      count: 0,
      days: 0,
    });
  });
});
