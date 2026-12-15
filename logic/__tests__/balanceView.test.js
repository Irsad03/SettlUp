/**
 * balanceView.test.js
 * Reiter „Balances“ und „All square!“ (Change add-balances-screen) mit den Werten aus
 * Figma 08/09 (Mallorca Trip).
 */
import * as mallorca from '../fixtures/mallorcaTrip';
import {
  allSquareSummary,
  balanceRows,
  canMarkAsPaid,
  groupSettlement,
  isAllSquare,
  paymentLabel,
} from '../balanceView';
import { settlementFromRow, settlementsByGroup } from '../settlementRows';

const people = {
  you: { name: 'Emanuel', color: '#4F46E5' },
  anna: { name: 'Anna', color: '#BE4B6E' },
  lisa: { name: 'Lisa', color: '#C27A2C' },
  max: { name: 'Max', color: '#3B6FB6' },
};
const group = { members: mallorca.members, expenses: mallorca.expenses, settlements: mallorca.settlements };

describe('balances of Mallorca Trip (Figma 08)', () => {
  const { balances, payments } = groupSettlement(group);

  test('rows sorted by balance with bars', () => {
    const rows = balanceRows(balances, group.members, people, 'you');
    expect(rows.map((r) => [r.name, r.cents, r.barPercent])).toEqual([
      ['Anna', 12035, 100],
      ['You', 6420, 53],
      ['Lisa', -8615, 72],
      ['Max', -9840, 82],
    ]);
  });

  test('three payments with labels', () => {
    expect(payments.map((p) => [paymentLabel(p, people, 'you'), p.amountCents])).toEqual([
      ['Max pays Anna', 9840],
      ['Lisa pays you', 6420],
      ['Lisa pays Anna', 2195],
    ]);
    expect(paymentLabel({ from: 'you', to: 'anna' }, people, 'you')).toBe('You pay Anna');
  });

  test('only payer and receiver can mark as paid', () => {
    const maxPaysAnna = payments[0];
    expect(canMarkAsPaid(maxPaysAnna, 'max')).toBe(true);
    expect(canMarkAsPaid(maxPaysAnna, 'anna')).toBe(true);
    expect(canMarkAsPaid(maxPaysAnna, 'you')).toBe(false);
  });
});

describe('all square (Figma 09)', () => {
  test('not settled while someone owes', () => {
    expect(isAllSquare(groupSettlement(group).balances)).toBe(false);
  });

  test('3 payments, €184.55 settled, 7 days (2 to 8 Dec, both counted)', () => {
    const settled = {
      members: ['you', 'anna', 'lisa', 'max'],
      expenses: [{ spentAt: '2026-12-02', paidBy: 'anna', amountCents: 400, shares: { anna: 100, you: 100, lisa: 100, max: 100 } }],
      settlements: [
        { from: 'max', to: 'anna', amountCents: 9840 },
        { from: 'lisa', to: 'you', amountCents: 6420 },
        { from: 'lisa', to: 'anna', amountCents: 2195 },
      ],
    };
    expect(allSquareSummary(settled, new Date(2026, 11, 8))).toEqual({
      payments: 3,
      settledCents: 18455,
      days: 7,
    });
  });

  test('all zero is all square', () => {
    expect(isAllSquare({ you: 0, anna: 0 })).toBe(true);
  });
});

describe('settlement rows', () => {
  test('maps Supabase columns', () => {
    const row = {
      id: 's1',
      group_id: 'g1',
      from_user: 'max',
      to_user: 'anna',
      amount_cents: 9840,
      created_by: 'max',
      created_at: '2026-12-09T10:00:00Z',
    };
    expect(settlementFromRow(row)).toEqual({
      id: 's1',
      from: 'max',
      to: 'anna',
      amountCents: 9840,
      createdBy: 'max',
      createdAt: '2026-12-09T10:00:00Z',
    });
    expect(settlementsByGroup([row], ['g1', 'g2'])).toEqual({
      g1: [settlementFromRow(row)],
      g2: [],
    });
  });
});
