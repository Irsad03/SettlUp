/**
 * groupIcons.js
 * Die sechs Gruppen-Icons aus Figma 03 (New group): Sonne, Haus, Berg, Leute, Ticket, Auto.
 * Feather-Icons wie im Rest der App; Ticket und Auto gibt es dort nicht, die kommen aus
 * MaterialCommunityIcons (beide in @expo/vector-icons, siehe RESOURCES.md).
 */
export const GROUP_ICONS = [
  { id: 'sun', label: 'Sun', set: 'feather', glyph: 'sun', color: '#C2410C' },
  { id: 'home', label: 'Home', set: 'feather', glyph: 'home', color: '#4F46E5' },
  { id: 'mountain', label: 'Mountain', set: 'feather', glyph: 'triangle', color: '#0F766E' },
  { id: 'people', label: 'People', set: 'feather', glyph: 'users', color: '#7C3AED' },
  { id: 'ticket', label: 'Ticket', set: 'mci', glyph: 'ticket-outline', color: '#BE4B6E' },
  { id: 'car', label: 'Car', set: 'mci', glyph: 'car-outline', color: '#3B6FB6' },
];

export function getGroupIcon(id) {
  return GROUP_ICONS.find((icon) => icon.id === id) ?? GROUP_ICONS[0];
}

export const CURRENCIES = [
  { code: 'EUR', label: 'EUR · Euro (€)' },
  { code: 'CHF', label: 'CHF · Swiss franc' },
  { code: 'USD', label: 'USD · US dollar ($)' },
  { code: 'GBP', label: 'GBP · British pound (£)' },
];

export function getCurrency(code) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}
