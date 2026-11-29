/**
 * mockData.js
 * Beispieldaten für die App-Shell, bis Supabase angebunden ist (Change add-groups).
 * Gruppen, Namen und Beträge aus Figma 02 (Groups). Die Salden werden mit der echten
 * Logik aus logic/ berechnet, nicht fest eingetragen.
 */
import { computeBalances } from '../logic/computeBalances';
import { splitEqual } from '../logic/splitAmount';
import * as mallorca from '../logic/fixtures/mallorcaTrip';

export const currentUser = { id: 'you', name: 'Emanuel' };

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
    icon: 'triangle',
    iconColor: '#0F766E',
    currency: 'EUR',
    members: ['you', 'anna', 'max', 'jonas', 'sara'],
    expenses: [],
    settlements: [],
  },
];

/** Saldo des aktuellen Users in einer Gruppe, in Cent. */
export function myBalance(group, userId = currentUser.id) {
  return computeBalances(group.expenses, group.settlements, group.members)[userId] ?? 0;
}

export function getGroup(groupId) {
  return groups.find((group) => group.id === groupId);
}
