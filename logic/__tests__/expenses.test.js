/**
 * expenses.test.js
 * Logik-Tests zu add-expenses: Ziffernfeld, Kategorie-Vorschlag, Liste nach Tag.
 */
import { centsToText, pressKey, textToCents } from '../amountInput';
import { nextCategory, suggestCategory } from '../suggestCategory';
import { dayHeading, formatDay, groupExpensesByDay, myPart, paidByText } from '../expenseList';
import { expenses } from '../fixtures/mallorcaTrip';

const type = (keys, start = '') => keys.split('').reduce((text, key) => pressKey(text, key), start);

describe('amountInput', () => {
  test('9, 6 gives €96.00', () => {
    expect(type('96')).toBe('96');
    expect(textToCents(type('96'))).toBe(9600);
  });

  test('decimals are limited to two', () => {
    expect(type('58.405')).toBe('58.40');
    expect(textToCents('58.4')).toBe(5840);
  });

  test('leading dot and zeros', () => {
    expect(type('.5')).toBe('0.5');
    expect(type('007')).toBe('7');
    expect(type('1..2')).toBe('1.2');
  });

  test('backspace removes the last character', () => {
    expect(pressKey('96', '⌫')).toBe('9');
    expect(pressKey('', '⌫')).toBe('');
  });

  test('at most seven digits before the dot', () => {
    expect(type('123456789')).toBe('1234567');
  });

  test('cents back to text for editing', () => {
    expect(centsToText(9600)).toBe('96');
    expect(centsToText(5840)).toBe('58.40');
    expect(centsToText(5)).toBe('0.05');
    expect(centsToText(0)).toBe('');
  });
});

describe('Requirement: Category suggestion', () => {
  test('Scenario: Titles from Figma 06', () => {
    expect(suggestCategory('Dinner at Can Paco')).toBe('food');
    expect(suggestCategory('Groceries Mercadona')).toBe('groceries');
    expect(suggestCategory('Boat tour Dragonera')).toBe('activities');
    expect(suggestCategory('Rental car')).toBe('transport');
    expect(suggestCategory('Airbnb Palma')).toBe('accommodation');
  });

  test('German titles and plurals', () => {
    expect(suggestCategory('Abendessen beim Italiener')).toBe('food');
    expect(suggestCategory('Einkauf Billa')).toBe('groceries');
    expect(suggestCategory('Putzmittel')).toBe('household');
    expect(suggestCategory('Concert tickets')).toBe('activities');
  });

  test('whole words only', () => {
    expect(suggestCategory('Trip to Barcelona')).toBe('other');
    expect(suggestCategory('Birthday card')).toBe('other');
  });

  test('Scenario: Unknown title', () => {
    expect(suggestCategory('Sunscreen')).toBe('other');
    expect(suggestCategory('')).toBe('other');
  });

  test('tapping the chip cycles through all categories', () => {
    expect(nextCategory('food')).toBe('groceries');
    expect(nextCategory('other')).toBe('food');
  });
});

describe('Requirement: Expense list by day', () => {
  test('Scenario: Day headings', () => {
    const sections = groupExpensesByDay(expenses, '2026-06-14');
    expect(sections.map((s) => s.title)).toEqual(['Today', 'Yesterday', '12 Jun']);
    expect(sections[0].data.map((e) => e.title)).toEqual([
      'Dinner at Can Paco',
      'Groceries Mercadona',
    ]);
  });

  test('newest created expense comes first on the same day', () => {
    const added = { ...expenses[0], id: 'new', title: 'Pizza night', createdAt: 1 };
    const sections = groupExpensesByDay([...expenses, added], '2026-06-14');
    expect(sections[0].data[0].title).toBe('Pizza night');
  });

  test('dates in other months and with year', () => {
    expect(dayHeading('2026-05-31', '2026-06-01')).toBe('Yesterday');
    expect(formatDay('2026-06-12', { withYear: true })).toBe('12 Jun 2026');
  });

  test('Scenario: Rows from Figma 06', () => {
    const people = { anna: { name: 'Anna' } };
    const [dinner, groceries] = expenses;
    expect(paidByText(dinner, 'you', people)).toBe('Anna paid');
    expect(myPart(dinner, 'you')).toEqual({ kind: 'owe', cents: 2400 });
    expect(paidByText(groceries, 'you', people)).toBe('You paid');
    expect(myPart(groceries, 'you')).toEqual({ kind: 'lent', cents: 4380 });
  });

  test('only you: paid alone and carries everything', () => {
    expect(myPart({ paidBy: 'you', amountCents: 6000, shares: { you: 6000 } }, 'you')).toEqual({
      kind: 'own',
      cents: 6000,
    });
  });

  test('paid for the others only counts as lent', () => {
    expect(myPart({ paidBy: 'you', amountCents: 2000, shares: { anna: 2000 } }, 'you')).toEqual({
      kind: 'lent',
      cents: 2000,
    });
  });

  test('not involved', () => {
    expect(myPart({ paidBy: 'anna', amountCents: 1000, shares: { anna: 1000 } }, 'you')).toEqual({
      kind: 'none',
      cents: 0,
    });
  });
});
