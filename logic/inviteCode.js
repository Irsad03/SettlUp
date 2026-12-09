/**
 * inviteCode.js
 * Join-Codes von Gruppen (Change add-group-invites, Figma 04/05): 8 Zeichen aus Großbuchstaben
 * und Ziffern ohne 0, O, 1, I. Gespeichert ohne Bindestrich („7K4P2MXQ“), angezeigt als
 * „7K4P – 2MXQ“, geteilt und kopiert als „7K4P-2MXQ“. Reine Funktionen, ohne Supabase testbar.
 * Spec: openspec/changes/add-group-invites/specs/group-invites/spec.md
 */

export const CODE_LENGTH = 8;
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** '7k4p-2mxq' → '7K4P2MXQ'. Leerzeichen und Striche fallen weg, höchstens 8 Zeichen. */
export function normalizeCode(text) {
  return String(text ?? '')
    .toUpperCase()
    .replace(/[\s\-–—]/g, '')
    .slice(0, CODE_LENGTH);
}

/** Alle 8 Stellen da und nur erlaubte Zeichen. */
export function isCompleteCode(text) {
  const code = normalizeCode(text);
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
}

/** Anzeige auf Invite people: '7K4P – 2MXQ'. */
export function formatCode(code) {
  const c = normalizeCode(code);
  return c.length > 4 ? `${c.slice(0, 4)} – ${c.slice(4)}` : c;
}

/** Zum Teilen und Kopieren: '7K4P-2MXQ'. */
export function shareCode(code) {
  const c = normalizeCode(code);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}

/** Text für das Teilen-Menü. */
export function shareMessage(groupName, code) {
  return `Join "${groupName}" on SettlUp with the code ${shareCode(code)}`;
}

/** „Valid for 7 days“ – ganze Tage bis zum Ablauf, mindestens 1 solange der Code gilt. */
export function validForText(expiresAt, now = Date.now()) {
  const ms = Date.parse(expiresAt) - now;
  if (!(ms > 0)) return 'Expired';
  const days = Math.max(1, Math.round(ms / 86400000));
  return days === 1 ? 'Valid for 1 day' : `Valid for ${days} days`;
}
