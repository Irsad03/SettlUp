/**
 * mallorcaTrip.js
 * Testdaten der Gruppe „Mallorca Trip“.
 * Die fünf Ausgaben stehen so in Figma 06 (Group – Expenses), „Total spent €1,248.60“.
 * Figma zeigt nicht alle Daten der Gruppe. Ergänzt (erfunden) sind deshalb eine Ausgabe
 * über 24,20 (damit „Total spent“ stimmt) und drei frühere Ausgleichszahlungen an Lisa,
 * damit die Salden genau Figma 08 (Group – Balances) ergeben:
 * Anna +120,35 · You +64,20 · Lisa −86,15 · Max −98,40.
 */
import { splitEqual } from '../splitAmount';

export const members = ['you', 'anna', 'lisa', 'max'];

const expense = (title, paidBy, amountCents, spentAt, category, splitBetween = members) => ({
  id: `mallorca-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  title,
  paidBy,
  amountCents,
  spentAt,
  category,
  splitMode: 'equal',
  shares: splitEqual(amountCents, splitBetween),
});

export const expenses = [
  // Figma 06
  expense('Dinner at Can Paco', 'anna', 9600, '2026-06-14', 'food'),
  expense('Groceries Mercadona', 'you', 5840, '2026-06-14', 'groceries'),
  expense('Boat tour Dragonera', 'anna', 24000, '2026-06-13', 'activities'),
  expense('Rental car', 'you', 21000, '2026-06-13', 'transport'),
  expense('Airbnb Palma', 'lisa', 62000, '2026-06-12', 'accommodation'),
  // ergänzte Testdaten
  expense('Ice cream & coffee', 'max', 2420, '2026-06-12', 'food'),
];

// ergänzte Testdaten: frühere „Mark as paid“-Zahlungen
export const settlements = [
  { from: 'anna', to: 'lisa', amountCents: 9650 },
  { from: 'you', to: 'lisa', amountCents: 10795 },
  { from: 'max', to: 'lisa', amountCents: 18955 },
];
