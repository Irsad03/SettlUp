// Tests: Betrag aufteilen
import { shareRange, splitEqual, splitByPercent, splitByItems } from '../splitAmount';

const sum = (shares) => Object.values(shares).reduce((a, b) => a + b, 0);

describe('Requirement: Equal split with cent rounding', () => {
  test('Scenario: Dinner split by four', () => {
    expect(splitEqual(9600, ['you', 'anna', 'lisa', 'max'])).toEqual({
      you: 2400, anna: 2400, lisa: 2400, max: 2400,
    });
  });

  test('Scenario: Ten euros split by three', () => {
    const shares = splitEqual(1000, ['a', 'b', 'c']);
    expect(shares).toEqual({ a: 334, b: 333, c: 333 });
    expect(sum(shares)).toBe(1000);
  });

  test('rejects an empty member list', () => {
    expect(() => splitEqual(1000, [])).toThrow();
  });
});

describe('Requirement: Percentage split', () => {
  test('Scenario: Thirty percent of the dinner', () => {
    const shares = splitByPercent(9600, { you: 30, anna: 25, lisa: 25, max: 20 });
    expect(shares.you).toBe(2880);
    expect(sum(shares)).toBe(9600);
  });

  test('Scenario: Percentages do not add up', () => {
    expect(() => splitByPercent(9600, { you: 30, anna: 60 })).toThrow();
  });

  test('odd percentages still add up exactly', () => {
    const shares = splitByPercent(1000, { a: 33.3, b: 33.3, c: 33.4 });
    expect(sum(shares)).toBe(1000);
  });
});

describe('Items split', () => {
  test('shared items are split between their people', () => {
    const shares = splitByItems([
      { name: 'Paella', amountCents: 3000, assignedTo: ['you', 'anna'] },
      { name: 'Sangria', amountCents: 1000, assignedTo: ['you', 'anna', 'lisa'] },
      { name: 'Tapas', amountCents: 1250, assignedTo: ['max'] },
    ]);
    expect(shares).toEqual({ you: 1834, anna: 1833, lisa: 333, max: 1250 });
    expect(sum(shares)).toBe(5250);
  });

  test('rejects an unassigned item', () => {
    expect(() => splitByItems([{ name: 'Water', amountCents: 200, assignedTo: [] }])).toThrow();
  });
});

describe('Requirement: Equal split (amount per person matches the shares)', () => {
  test('Scenario: Uneven cents', () => {
    expect(shareRange(splitEqual(10000, ['you', 'anna', 'lisa']))).toEqual({ min: 3333, max: 3334 });
  });

  test('Scenario: Four people (Figma 16)', () => {
    expect(shareRange(splitEqual(9600, ['you', 'anna', 'lisa', 'max']))).toEqual({
      min: 2400,
      max: 2400,
    });
  });

  test('no shares', () => {
    expect(shareRange({})).toEqual({ min: 0, max: 0 });
  });
});
