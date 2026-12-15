/**
 * profile.js
 * Tab „Profile“ (Figma 22): Kennzahlen für die Pillen, Prüfung des Namens und der CSV-Export
 * aller Ausgaben. Reine Funktionen ohne UI. Beträge in ganzen Cent.
 * Spec: openspec/specs/profile/spec.md
 */
import { collectExpenses } from './allExpenses';
import { getCategory } from '../theme/categories';

export const NAME_MAX = 40;

/** „3 groups“, „6 friends“: friends = verschiedene andere Mitglieder aller Gruppen. */
export function profileStats(groups, userId) {
  const friends = new Set();
  for (const group of groups) {
    for (const member of group.members ?? []) {
      if (member !== userId) friends.add(member);
    }
  }
  return { groups: groups.length, friends: friends.size };
}

/** "1 group" / "3 groups" */
export function countLabel(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** Jahr der Registrierung aus dem ISO-Zeitstempel, oder null. */
export function memberSinceYear(iso) {
  const ms = Date.parse(iso ?? '');
  return Number.isNaN(ms) ? null : new Date(ms).getFullYear();
}

/** Fehlertext für den Namen, oder null wenn er passt. */
export function validateName(text) {
  const name = String(text ?? '').trim();
  if (name.length === 0) return 'Please enter your name.';
  if (name.length > NAME_MAX) return `Use at most ${NAME_MAX} characters.`;
  return null;
}

function csvField(value) {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function plainAmount(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

export const CSV_HEADER = 'Date,Group,Title,Category,Paid by,Amount,Currency,Your share';

/**
 * Alle Ausgaben aller Gruppen als CSV, neueste zuerst.
 * @returns {{ csv: string, count: number }}
 */
export function expensesCsv(groups, userId, people) {
  const expenses = collectExpenses(groups).sort((a, b) => {
    if (a.spentAt !== b.spentAt) return a.spentAt < b.spentAt ? 1 : -1;
    return (b.createdAt ?? 0) - (a.createdAt ?? 0);
  });
  const lines = expenses.map((e) =>
    [
      e.spentAt,
      e.groupName,
      e.title,
      getCategory(e.category).label,
      people?.[e.paidBy]?.name ?? 'Someone',
      plainAmount(e.amountCents),
      e.currency,
      plainAmount(e.shares?.[userId] ?? 0),
    ]
      .map(csvField)
      .join(','),
  );
  return { csv: [CSV_HEADER, ...lines].join('\n'), count: expenses.length };
}
