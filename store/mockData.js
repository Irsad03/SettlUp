/**
 * mockData.js
 * Beispieldaten aus Figma 02/06. Seit add-groups kommen die echten Gruppen aus Supabase;
 * diese Daten nutzen nur noch die Tests (services/__mocks__/groupService.js).
 * Gruppen, Namen und Beträge aus Figma 02 (Groups). Die Salden werden mit der echten
 * Logik aus logic/ berechnet, nicht fest eingetragen.
 * add-activity: WG Dornbirn hat Ersteller und Beitrittszeiten für den Verlauf im Tab Activity.
 */
import { splitEqual } from '../logic/splitAmount';
import * as mallorca from '../logic/fixtures/mallorcaTrip';

export const people = {
  you: { name: 'Emanuel', color: '#4F46E5' },
  anna: { name: 'Anna', color: '#BE4B6E' },
  lisa: { name: 'Lisa', color: '#C27A2C' },
  max: { name: 'Max', color: '#3B6FB6' },
  jonas: { name: 'Jonas', color: '#3E8E63' },
  sara: { name: 'Sara', color: '#5B5BD6' },
};

const wgMembers = ['you', 'jonas', 'sara'];

export const groups = [
  {
    id: 'mallorca-trip',
    name: 'Mallorca Trip',
    icon: 'sun',
    iconColor: '#C2410C',
    roles: { you: 'admin' },
    currency: 'EUR',
    members: mallorca.members,
    expenses: mallorca.expenses,
    settlements: mallorca.settlements,
  },
  {
    id: 'wg-dornbirn',
    name: 'WG Dornbirn',
    icon: 'home',
    iconColor: '#4F46E5',
    roles: { jonas: 'admin' },
    createdBy: 'jonas',
    joinedAt: {
      jonas: '2026-11-01T08:00:00.000Z',
      you: '2026-11-02T09:00:00.000Z',
      sara: '2026-11-03T08:15:00.000Z',
    },
    currency: 'EUR',
    members: wgMembers,
    expenses: [
      {
        id: 'wg-cleaning-supplies',
        title: 'Cleaning supplies',
        paidBy: 'jonas',
        amountCents: 3750,
        spentAt: '2026-11-20',
        category: 'household',
        splitMode: 'equal',
        shares: splitEqual(3750, wgMembers),
      },
    ],
    settlements: [],
  },
  {
    id: 'ski-weekend-lech',
    name: 'Ski Weekend Lech',
    icon: 'mountain',
    iconColor: '#0F766E',
    roles: { anna: 'admin' },
    currency: 'EUR',
    members: ['you', 'anna', 'max', 'jonas', 'sara'],
    expenses: [],
    settlements: [],
  },
];
