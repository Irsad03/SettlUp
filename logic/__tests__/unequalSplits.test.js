/**
 * unequalSplits.test.js
 * Logik-Tests zu add-unequal-splits: Tortendiagramm (Figma 17), Posten (Figma 18),
 * Zusammenfassung „Split done!“ (Figma 19).
 */
import {
  angleToPercent,
  boundariesFromPercents,
  equalPercents,
  moveBoundary,
  nearestBoundary,
  percentToPoint,
  percentsFromBoundaries,
} from '../pieSplit';
import {
  isAssignedToAll,
  itemsSummary,
  parseAmount,
  toggleAll,
  toggleAssignee,
  totalsByPerson,
} from '../itemSplit';
import { debtsFromExpense, participantCount } from '../splitSummary';
import { splitByPercent } from '../splitAmount';

const members = ['you', 'anna', 'lisa', 'max'];

describe('pie', () => {
  test('equal percents add up to 100', () => {
    expect(equalPercents(members)).toEqual({ you: 25, anna: 25, lisa: 25, max: 25 });
    expect(equalPercents(['a', 'b', 'c'])).toEqual({ a: 34, b: 33, c: 33 });
  });

  test('Figma 17: 30 / 30 / 20 / 20 gives €28.80, €28.80, €19.20, €19.20', () => {
    let boundaries = boundariesFromPercents(members, equalPercents(members));
    expect(boundaries).toEqual([25, 50, 75]);
    boundaries = moveBoundary(boundaries, 0, 30);
    boundaries = moveBoundary(boundaries, 1, 60);
    boundaries = moveBoundary(boundaries, 2, 80);
    const percents = percentsFromBoundaries(members, boundaries);
    expect(percents).toEqual({ you: 30, anna: 30, lisa: 20, max: 20 });
    expect(splitByPercent(9600, percents)).toEqual({
      you: 2880,
      anna: 2880,
      lisa: 1920,
      max: 1920,
    });
  });

  test('a slice never gets smaller than 1 %', () => {
    expect(moveBoundary([25, 50, 75], 1, 10)).toEqual([25, 26, 75]);
    expect(moveBoundary([25, 50, 75], 2, 120)).toEqual([25, 50, 99]);
  });

  test('angles: top is 0 %, right 25 %, bottom 50 %, left 75 %', () => {
    expect(angleToPercent(0, -10)).toBeCloseTo(0);
    expect(angleToPercent(10, 0)).toBeCloseTo(25);
    expect(angleToPercent(0, 10)).toBeCloseTo(50);
    expect(angleToPercent(-10, 0)).toBeCloseTo(75);
    const p = percentToPoint(25, 10);
    expect(p.x).toBeCloseTo(10);
    expect(p.y).toBeCloseTo(0);
  });

  test('nearest handle', () => {
    expect(nearestBoundary([25, 50, 75], 48)).toBe(1);
    expect(nearestBoundary([25, 50, 75], 90)).toBe(-1);
  });
});

describe('items', () => {
  test('amounts with comma or dot', () => {
    expect(parseAmount('22')).toBe(2200);
    expect(parseAmount('22,5')).toBe(2250);
    expect(parseAmount('€ 38.00')).toBe(3800);
    expect(parseAmount('abc')).toBe(0);
    expect(parseAmount('1.234')).toBe(0);
  });

  test('assign and unassign people, keep group order', () => {
    let item = { name: '2x Paella', amountCents: 3800, assignedTo: [] };
    item = toggleAssignee(item, 'anna', members);
    item = toggleAssignee(item, 'you', members);
    expect(item.assignedTo).toEqual(['you', 'anna']);
    item = toggleAssignee(item, 'anna', members);
    expect(item.assignedTo).toEqual(['you']);
  });

  test('All toggles everyone', () => {
    let item = { name: '4x Sangria', amountCents: 2400, assignedTo: ['you'] };
    item = toggleAll(item, members);
    expect(isAssignedToAll(item, members)).toBe(true);
    item = toggleAll(item, members);
    expect(item.assignedTo).toEqual([]);
  });

  test('Figma 18: €62.00 of €96.00 assigned, €34.00 left', () => {
    const items = [
      { name: '2x Paella', amountCents: 3800, assignedTo: ['you', 'anna'] },
      { name: '4x Sangria', amountCents: 2400, assignedTo: members },
      { name: 'Tapas mix', amountCents: 2200, assignedTo: [] },
      { name: 'Dessert', amountCents: 1200, assignedTo: [] },
    ];
    const summary = itemsSummary(items, 9600);
    expect(summary.assignedCents).toBe(6200);
    expect(summary.leftCents).toBe(3400);
    expect(summary.complete).toBe(false);
    expect(totalsByPerson(items)).toEqual({ you: 2500, anna: 2500, lisa: 600, max: 600 });
  });

  test('complete only when everything is assigned and the items match the total', () => {
    const items = [
      { name: 'A', amountCents: 6000, assignedTo: ['you'] },
      { name: 'B', amountCents: 3600, assignedTo: ['anna'] },
    ];
    expect(itemsSummary(items, 9600).complete).toBe(true);
    expect(itemsSummary(items, 10000).complete).toBe(false);
    expect(itemsSummary([], 0).complete).toBe(false);
  });
});

describe('split done', () => {
  test('Figma 19: Anna, Lisa and Max owe you', () => {
    const expense = { paidBy: 'you', shares: { you: 2880, anna: 2880, lisa: 1920, max: 1920 } };
    expect(debtsFromExpense(expense, members)).toEqual([
      { debtor: 'anna', creditor: 'you', cents: 2880 },
      { debtor: 'lisa', creditor: 'you', cents: 1920 },
      { debtor: 'max', creditor: 'you', cents: 1920 },
    ]);
    expect(participantCount(expense)).toBe(4);
  });

  test('people without a share are left out', () => {
    const expense = { paidBy: 'anna', shares: { anna: 5000, you: 5000, max: 0 } };
    expect(debtsFromExpense(expense, members)).toEqual([
      { debtor: 'you', creditor: 'anna', cents: 5000 },
    ]);
    expect(participantCount(expense)).toBe(2);
  });
});
