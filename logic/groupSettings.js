// Gruppeneinstellungen: wer darf was
import { computeBalances } from './computeBalances';

export const MAX_GROUP_NAME = 40;
export const SETTLE_FIRST = 'Settle up first';
export const CURRENCY_LOCKED = "Currency can't change once expenses exist";
export const ADMIN_ONLY = 'Only the admin can change the name, icon and currency.';

// Admin der Gruppe?
export function isAdmin(group, userId) {
  return group?.roles?.[userId] === 'admin';
}

// Währung nur ohne Ausgaben änderbar
export function canChangeCurrency(group) {
  return (group?.expenses ?? []).length === 0;
}

// Salden aller Mitglieder in Cent
export function groupBalances(group) {
  return computeBalances(group.expenses ?? [], group.settlements ?? [], group.members ?? []);
}

// Mitglied entfernen erlaubt?
export function memberRemoval(group, userId, memberId) {
  if (!isAdmin(group, userId) || memberId === userId) {
    return { allowed: false, reason: null };
  }
  if ((groupBalances(group)[memberId] ?? 0) !== 0) {
    return { allowed: false, reason: SETTLE_FIRST };
  }
  return { allowed: true, reason: null };
}

// Gruppe verlassen erlaubt?
export function leaving(group, userId) {
  if ((groupBalances(group)[userId] ?? 0) !== 0) {
    return { allowed: false, reason: SETTLE_FIRST };
  }
  return { allowed: true, reason: null };
}

// Fehlertext für den Namen oder null
export function validateGroupName(text) {
  const name = String(text ?? '').trim();
  if (name.length === 0) return 'Please enter a group name.';
  if (name.length > MAX_GROUP_NAME) return `Use at most ${MAX_GROUP_NAME} characters.`;
  return null;
}
