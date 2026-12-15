/**
 * profile.test.js
 * Pillen, Namensprüfung und CSV-Export des Tabs „Profile“ (Figma 22).
 * Spec: openspec/specs/profile/spec.md
 */
import {
  CSV_HEADER,
  countLabel,
  expensesCsv,
  memberSinceYear,
  profileStats,
  validateName,
} from '../profile';

const people = { you: { name: 'Emanuel' }, anna: { name: 'Anna' }, jonas: { name: 'Jonas' } };

const groups = [
  {
    id: 'm',
    name: 'Mallorca Trip',
    currency: 'EUR',
    members: ['you', 'anna', 'lisa', 'max'],
    expenses: [
      {
        id: 'e1',
        title: 'Dinner at Can Paco',
        paidBy: 'anna',
        amountCents: 9600,
        spentAt: '2026-06-14',
        category: 'food',
        shares: { you: 2400, anna: 2400, lisa: 2400, max: 2400 },
      },
    ],
  },
  {
    id: 'w',
    name: 'WG Dornbirn',
    currency: 'CHF',
    members: ['you', 'jonas', 'anna'],
    expenses: [
      {
        id: 'e2',
        title: 'Soap, "eco", 2 pcs',
        paidBy: 'you',
        amountCents: 3750,
        spentAt: '2026-11-20',
        category: 'household',
        shares: { you: 1250, jonas: 1250, anna: 1250 },
      },
    ],
  },
  { id: 's', name: 'Ski', currency: 'EUR', members: ['you'], expenses: [] },
];

test('profileStats counts groups and different other members', () => {
  expect(profileStats(groups, 'you')).toEqual({ groups: 3, friends: 4 });
  expect(profileStats([], 'you')).toEqual({ groups: 0, friends: 0 });
});

test('countLabel uses singular for one', () => {
  expect(countLabel(1, 'group')).toBe('1 group');
  expect(countLabel(3, 'group')).toBe('3 groups');
  expect(countLabel(0, 'friend')).toBe('0 friends');
});

test('memberSinceYear', () => {
  expect(memberSinceYear('2026-11-29T10:00:00.000Z')).toBe(2026);
  expect(memberSinceYear(null)).toBeNull();
});

test('validateName', () => {
  expect(validateName('  Emanuel P. ')).toBeNull();
  expect(validateName('   ')).toBe('Please enter your name.');
  expect(validateName('x'.repeat(41))).toBe('Use at most 40 characters.');
  expect(validateName('x'.repeat(40))).toBeNull();
});

test('expensesCsv: header, newest first, quoting, plain amounts', () => {
  const { csv, count } = expensesCsv(groups, 'you', people);
  expect(count).toBe(2);
  expect(csv.split('\n')).toEqual([
    CSV_HEADER,
    '2026-11-20,WG Dornbirn,"Soap, ""eco"", 2 pcs",Household,Emanuel,37.50,CHF,12.50',
    '2026-06-14,Mallorca Trip,Dinner at Can Paco,Food,Anna,96.00,EUR,24.00',
  ]);
});

test('expensesCsv without expenses is only the header', () => {
  expect(expensesCsv([groups[2]], 'you', people)).toEqual({ csv: CSV_HEADER, count: 0 });
});
