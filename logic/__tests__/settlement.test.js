// Tests: Salden und Settle up
import { computeBalances } from '../computeBalances';
import { settleUp } from '../settleUp';
import { expenses, members, settlements } from '../fixtures/mallorcaTrip';

const sum = (balances) => Object.values(balances).reduce((a, b) => a + b, 0);
// bezahlt eintragen wie die Datenbank
const markAsPaid = (list, payment) => [...list, payment];

describe('Requirement: Member balance', () => {
  test('Scenario: Balances of Mallorca Trip', () => {
    const balances = computeBalances(expenses, settlements, members);
    expect(balances).toEqual({ anna: 12035, you: 6420, lisa: -8615, max: -9840 });
    expect(sum(balances)).toBe(0);
  });

  test('members without expenses have a zero balance', () => {
    expect(computeBalances([], [], ['you', 'anna'])).toEqual({ you: 0, anna: 0 });
  });

  test('rejects shares that do not add up', () => {
    expect(() =>
      computeBalances([{ paidBy: 'you', amountCents: 1000, shares: { you: 500, anna: 400 } }]),
    ).toThrow();
  });
});

describe('Figma 06 data', () => {
  test('total spent is €1,248.60', () => {
    expect(expenses.reduce((sum, e) => sum + e.amountCents, 0)).toBe(124860);
  });

  test('your share of the dinner is €24.00 and of the Airbnb €155.00', () => {
    expect(expenses[0].shares.you).toBe(2400);
    expect(expenses[4].shares.you).toBe(15500);
  });
});

describe('Requirement: Minimal settle-up payments', () => {
  test('Scenario: Three payments settle the trip', () => {
    const balances = computeBalances(expenses, settlements, members);
    expect(settleUp(balances)).toEqual([
      { from: 'max', to: 'anna', amountCents: 9840 },
      { from: 'lisa', to: 'you', amountCents: 6420 },
      { from: 'lisa', to: 'anna', amountCents: 2195 },
    ]);
  });

  test('Scenario: Group is settled', () => {
    expect(settleUp({ you: 0, anna: 0, lisa: 0, max: 0 })).toEqual([]);
  });

  test('needs at most n-1 payments', () => {
    const balances = { a: 500, b: 300, c: -100, d: -200, e: -500 };
    expect(settleUp(balances).length).toBeLessThanOrEqual(4);
  });
});

describe('Requirement: Mark as paid', () => {
  test('Scenario: Max pays Anna', () => {
    const paid = markAsPaid(settlements, { from: 'max', to: 'anna', amountCents: 9840 });
    const balances = computeBalances(expenses, paid, members);
    expect(balances.max).toBe(0);
    expect(settleUp(balances)).toHaveLength(2);
  });

  test('all payments marked as paid → All square', () => {
    let paid = settlements;
    for (const payment of settleUp(computeBalances(expenses, paid, members))) {
      paid = markAsPaid(paid, payment);
    }
    expect(settleUp(computeBalances(expenses, paid, members))).toEqual([]);
  });
});
