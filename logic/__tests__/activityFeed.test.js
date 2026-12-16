/**
 * activityFeed.test.js
 * Verlauf im Tab „Activity“ (Figma 20): Sätze, Beträge, Filter und Tage.
 * Spec: openspec/specs/activity/spec.md
 */
import {
  activityDayTime,
  activityText,
  activityTime,
  buildActivity,
  filterActivity,
  groupActivityByDay,
  groupActivityByGroup,
} from '../activityFeed';
import { splitEqual } from '../splitAmount';

const four = ['you', 'anna', 'lisa', 'max'];
const people = {
  you: { name: 'Emanuel' },
  anna: { name: 'Anna' },
  lisa: { name: 'Lisa' },
  max: { name: 'Max' },
  jonas: { name: 'Jonas' },
  sara: { name: 'Sara' },
};
const at = (day, time) => new Date(`2026-06-${day}T${time}:00`).getTime();
const iso = (day, time) => new Date(at(day, time)).toISOString();

const mallorca = {
  id: 'mallorca',
  name: 'Mallorca Trip',
  currency: 'EUR',
  createdBy: 'you',
  members: four,
  joinedAt: {},
  expenses: [
    {
      id: 'dinner',
      title: 'Dinner at Can Paco',
      paidBy: 'anna',
      createdBy: 'anna',
      amountCents: 9600,
      spentAt: '2026-06-14',
      shares: splitEqual(9600, four),
      createdAt: at(14, '19:42'),
    },
    {
      id: 'groceries',
      title: 'Groceries Mercadona',
      paidBy: 'you',
      createdBy: 'you',
      amountCents: 5840,
      spentAt: '2026-06-14',
      shares: splitEqual(5840, four),
      createdAt: at(14, '11:25'),
    },
    {
      id: 'boat',
      title: 'Boat tour Dragonera',
      paidBy: 'anna',
      amountCents: 24000,
      spentAt: '2026-06-13',
      shares: splitEqual(24000, four),
      createdAt: 0,
    },
  ],
  settlements: [
    { id: 's1', from: 'lisa', to: 'you', amountCents: 6420, createdAt: iso(14, '15:10') },
    { id: 's2', from: 'max', to: 'anna', amountCents: 1200, createdAt: null },
  ],
};

const wg = {
  id: 'wg',
  name: 'WG Dornbirn',
  currency: 'EUR',
  createdBy: 'jonas',
  members: ['you', 'jonas', 'sara'],
  joinedAt: { jonas: iso(13, '08:00'), sara: iso(13, '08:15') },
  expenses: [],
  settlements: [],
};

describe('buildActivity', () => {
  test('newest first, payment without time left out', () => {
    const entries = buildActivity([mallorca, wg]);
    expect(entries.map((e) => e.id)).toEqual([
      'expense-dinner',
      'payment-s1',
      'expense-groceries',
      'expense-boat',
      'member-wg-sara',
      'member-wg-jonas',
    ]);
  });

  test('expense without createdAt counts at noon of its day, actor falls back to payer', () => {
    const boat = buildActivity([mallorca]).find((e) => e.id === 'expense-boat');
    expect(boat.at).toBe(at(13, '12:00'));
    expect(boat.actorId).toBe('anna');
  });

  test('a deleted expense is simply not there', () => {
    const without = { ...mallorca, expenses: mallorca.expenses.slice(1) };
    expect(buildActivity([without]).some((e) => e.id === 'expense-dinner')).toBe(false);
  });
});

describe('activityText (Figma 20)', () => {
  const entries = buildActivity([mallorca, wg]);
  const text = (id) => activityText(entries.find((e) => e.id === id), 'you', people);

  test('Expense of another member: you owe', () => {
    expect(text('expense-dinner')).toEqual({
      sentence: 'Anna added Dinner at Can Paco',
      detail: 'Mallorca Trip · 19:42',
      amountText: '−€24.00',
      amountWord: 'you owe',
      tone: 'negative',
    });
  });

  test('Own expense: you lent', () => {
    expect(text('expense-groceries')).toMatchObject({
      sentence: 'You added Groceries Mercadona',
      amountText: '+€43.80',
      amountWord: 'you lent',
      tone: 'positive',
    });
  });

  test('Payment to me: received', () => {
    expect(text('payment-s1')).toMatchObject({
      sentence: 'Lisa paid you €64.20',
      detail: 'Mallorca Trip · 15:10',
      amountText: '+€64.20',
      amountWord: 'received',
    });
  });

  test('Own payment and payment between others', () => {
    const mine = { ...entries[1], payment: { from: 'you', to: 'anna', amountCents: 1000 } };
    expect(activityText(mine, 'you', people)).toMatchObject({
      sentence: 'You paid Anna €10.00',
      amountText: '−€10.00',
      amountWord: 'sent',
    });
    const others = { ...entries[1], payment: { from: 'max', to: 'anna', amountCents: 1200 } };
    expect(activityText(others, 'you', people)).toMatchObject({
      sentence: 'Max paid Anna €12.00',
      amountText: '€12.00',
      amountWord: null,
      tone: 'neutral',
    });
  });

  test('Members joined or created, without amount', () => {
    expect(text('member-wg-sara')).toMatchObject({
      sentence: 'Sara joined WG Dornbirn',
      detail: 'WG Dornbirn · 08:15',
      amountText: null,
    });
    expect(text('member-wg-jonas').sentence).toBe('Jonas created WG Dornbirn');
  });

  test('Expense that does not concern me shows the amount', () => {
    const other = {
      ...entries[0],
      expense: { ...mallorca.expenses[0], shares: { anna: 4800, lisa: 4800 } },
    };
    expect(activityText(other, 'you', people)).toMatchObject({ amountText: '€96.00', amountWord: null });
  });
});

describe('filterActivity and groupActivityByDay', () => {
  const entries = buildActivity([mallorca, wg]);

  test('filters by kind', () => {
    expect(filterActivity(entries, 'all')).toHaveLength(6);
    expect(filterActivity(entries, 'expenses').map((e) => e.kind)).toEqual(['expense', 'expense', 'expense']);
    expect(filterActivity(entries, 'payments').map((e) => e.id)).toEqual(['payment-s1']);
    expect(filterActivity(entries, 'members')).toHaveLength(2);
  });

  test('Today, Yesterday and a date', () => {
    const sections = groupActivityByDay(entries, new Date(at(14, '22:00')));
    expect(sections.map((s) => [s.title, s.data.length])).toEqual([
      ['Today', 3],
      ['Yesterday', 3],
    ]);
    const later = groupActivityByDay(entries, new Date(at(16, '09:00')));
    expect(later.map((s) => s.title)).toEqual(['14 Jun', '13 Jun']);
  });

  test('time with leading zero', () => {
    expect(activityTime(at(13, '08:05'))).toBe('08:05');
  });
});

describe('By group (improve-lists-and-invites)', () => {
  const entries = [
    { id: 'a', groupId: 'wg', at: at(14, '19:00') },
    { id: 'b', groupId: 'mallorca', at: at(13, '10:00') },
    { id: 'c', groupId: 'wg', at: at(12, '09:00') },
  ];
  const groups = [
    { id: 'mallorca', name: 'Mallorca Trip', icon: 'sun' },
    { id: 'wg', name: 'WG Dornbirn', icon: 'home' },
    { id: 'ski', name: 'Ski Weekend', icon: 'mountain' },
  ];

  test('groups start closed and keep the order of Your groups; empty groups are left out', () => {
    expect(groupActivityByGroup(entries, groups).map((x) => [x.title, x.count, x.data.length])).toEqual([
      ['Mallorca Trip', 1, 0],
      ['WG Dornbirn', 2, 0],
    ]);
  });

  test('an open group lists its entries newest first', () => {
    const sections = groupActivityByGroup(entries, groups, { wg: true });
    expect(sections[1]).toMatchObject({ open: true, icon: 'home' });
    expect(sections[1].data.map((e) => e.id)).toEqual(['a', 'c']);
  });

  test('day and time in the group view', () => {
    expect(activityDayTime(at(12, '19:42'), new Date(at(14, '08:00')))).toBe('12 Jun · 19:42');
    expect(activityDayTime(at(14, '07:05'), new Date(at(14, '08:00')))).toBe('Today · 07:05');
  });
});
