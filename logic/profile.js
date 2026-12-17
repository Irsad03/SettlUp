// Profil: Pillen und Namensprüfung
import { nameProblem } from './names';

// Anzahl Gruppen und Freunde
export function profileStats(groups, userId) {
  const friends = new Set();
  for (const group of groups) {
    for (const member of group.members ?? []) {
      if (member !== userId) friends.add(member);
    }
  }
  return { groups: groups.length, friends: friends.size };
}

// "1 group" / "3 groups"
export function countLabel(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

// Jahr der Registrierung
export function memberSinceYear(iso) {
  const ms = Date.parse(iso ?? '');
  return Number.isNaN(ms) ? null : new Date(ms).getFullYear();
}

// Fehlertext für den Namen oder null
export function validateName(text) {
  return nameProblem(text, 'Please enter your name.');
}
