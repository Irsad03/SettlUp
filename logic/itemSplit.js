// Split „Items“: Posten erfassen, zuordnen, prüfen
import { splitByItems } from './splitAmount';

// "22,5" → 2250, ungültig → 0
export function parseAmount(text) {
  const clean = String(text ?? '')
    .trim()
    .replace(/[€\s]/g, '')
    .replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(clean)) return 0;
  const [euros, decimals = ''] = clean.split('.');
  return Number(euros) * 100 + Number(decimals.padEnd(2, '0'));
}

// Person zuordnen/entfernen
export function toggleAssignee(item, memberId, memberOrder) {
  const has = item.assignedTo.includes(memberId);
  const next = has
    ? item.assignedTo.filter((id) => id !== memberId)
    : memberOrder.filter((id) => id === memberId || item.assignedTo.includes(id));
  return { ...item, assignedTo: next };
}

// „All“: alle zuordnen/entfernen
export function toggleAll(item, memberOrder) {
  const all = memberOrder.every((id) => item.assignedTo.includes(id));
  return { ...item, assignedTo: all ? [] : [...memberOrder] };
}

export function isAssignedToAll(item, memberOrder) {
  return memberOrder.length > 0 && memberOrder.every((id) => item.assignedTo.includes(id));
}

// Stand der Zuordnung (assigned, left, complete)
export function itemsSummary(items, totalCents) {
  const itemsCents = items.reduce((sum, item) => sum + item.amountCents, 0);
  const assignedCents = items
    .filter((item) => item.assignedTo.length > 0)
    .reduce((sum, item) => sum + item.amountCents, 0);
  const unassignedCount = items.filter((item) => item.assignedTo.length === 0).length;
  return {
    itemsCents,
    assignedCents,
    leftCents: totalCents - assignedCents,
    unassignedCount,
    complete: items.length > 0 && unassignedCount === 0 && itemsCents === totalCents,
  };
}

// Summe pro Person
export function totalsByPerson(items) {
  return splitByItems(items.filter((item) => item.assignedTo.length > 0));
}
