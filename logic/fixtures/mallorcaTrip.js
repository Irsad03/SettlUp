// Testdaten „Mallorca Trip“ (Figma + ergänzte Daten)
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
  // aus Figma
  expense('Dinner at Can Paco', 'anna', 9600, '2026-06-14', 'food'),
  expense('Groceries Mercadona', 'you', 5840, '2026-06-14', 'groceries'),
  expense('Boat tour Dragonera', 'anna', 24000, '2026-06-13', 'activities'),
  expense('Rental car', 'you', 21000, '2026-06-13', 'transport'),
  expense('Airbnb Palma', 'lisa', 62000, '2026-06-12', 'accommodation'),
  // ergänzt
  expense('Ice cream & coffee', 'max', 2420, '2026-06-12', 'food'),
];

// ergänzt: frühere Ausgleichszahlungen
export const settlements = [
  { from: 'anna', to: 'lisa', amountCents: 9650 },
  { from: 'you', to: 'lisa', amountCents: 10795 },
  { from: 'max', to: 'lisa', amountCents: 18955 },
];
