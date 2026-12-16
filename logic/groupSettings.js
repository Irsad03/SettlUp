/**
 * groupSettings.js
 * Wer darf in „Group settings“ was (Change add-group-management)? Reine Funktionen ohne UI.
 * Die Datenbank prüft dieselben Regeln noch einmal (supabase/migrations/20261215120000_add_group_management.sql).
 * Spec: openspec/specs/group-management/spec.md
 */
import { computeBalances } from './computeBalances';

export const MAX_GROUP_NAME = 40;
export const SETTLE_FIRST = 'Settle up first';
export const CURRENCY_LOCKED = "Currency can't change once expenses exist";
export const ADMIN_ONLY = 'Only the admin can change the name, icon and currency.';

/** Ist die Person Admin der Gruppe? */
export function isAdmin(group, userId) {
  return group?.roles?.[userId] === 'admin';
}

/** Die Währung lässt sich nur ändern, solange es keine Ausgaben gibt. */
export function canChangeCurrency(group) {
  return (group?.expenses ?? []).length === 0;
}

/** Salden aller aktiven Mitglieder in Cent. */
export function groupBalances(group) {
  return computeBalances(group.expenses ?? [], group.settlements ?? [], group.members ?? []);
}

/** Darf `userId` das Mitglied `memberId` entfernen? → `{ allowed, reason }` */
export function memberRemoval(group, userId, memberId) {
  if (!isAdmin(group, userId) || memberId === userId) {
    return { allowed: false, reason: null };
  }
  if ((groupBalances(group)[memberId] ?? 0) !== 0) {
    return { allowed: false, reason: SETTLE_FIRST };
  }
  return { allowed: true, reason: null };
}

/** Darf `userId` die Gruppe verlassen? → `{ allowed, reason }` */
export function leaving(group, userId) {
  if ((groupBalances(group)[userId] ?? 0) !== 0) {
    return { allowed: false, reason: SETTLE_FIRST };
  }
  return { allowed: true, reason: null };
}

/** Fehlertext für den Gruppennamen oder null. */
export function validateGroupName(text) {
  const name = String(text ?? '').trim();
  if (name.length === 0) return 'Please enter a group name.';
  if (name.length > MAX_GROUP_NAME) return `Use at most ${MAX_GROUP_NAME} characters.`;
  return null;
}
