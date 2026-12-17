// Gruppeneinstellungen: wer darf was
import { groupBalances } from './balanceView';
import { nameProblem } from './names';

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
  return nameProblem(text, 'Please enter a group name.');
}
