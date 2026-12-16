/**
 * profile.js
 * Tab „Profile“ (Figma 22): Kennzahlen für die Pillen und Prüfung des Namens. Reine Funktionen
 * ohne UI. Den Export (CSV, dann PDF) gibt es seit remove-export-and-invite-card nicht mehr.
 * Spec: openspec/specs/profile/spec.md
 */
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
