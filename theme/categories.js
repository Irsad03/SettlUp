/**
 * categories.js
 * Darstellung der Ausgaben-Kategorien: Name, Icon und Farben.
 * Icons aus MaterialCommunityIcons (@expo/vector-icons), passend zu Figma 06 und 11
 * (Besteck, Einkaufswagen, Ticket, Auto, Bett). Farben nach Figma 11 („Food“-Chip).
 */
export const categories = {
  food: { label: 'Food', icon: 'silverware-fork-knife', color: '#C2410C', soft: '#FFEDD5' },
  groceries: { label: 'Groceries', icon: 'cart-outline', color: '#B45309', soft: '#FEF3C7' },
  transport: { label: 'Transport', icon: 'car-outline', color: '#2563EB', soft: '#DBEAFE' },
  accommodation: { label: 'Accommodation', icon: 'bed-outline', color: '#4F46E5', soft: '#E0E7FF' },
  activities: { label: 'Activities', icon: 'ticket-outline', color: '#BE185D', soft: '#FCE7F3' },
  household: { label: 'Household', icon: 'home-outline', color: '#0F766E', soft: '#CCFBF1' },
  other: { label: 'Other', icon: 'tag-outline', color: '#64748B', soft: '#F1F5F9' },
};

export function getCategory(id) {
  return categories[id] ?? categories.other;
}
