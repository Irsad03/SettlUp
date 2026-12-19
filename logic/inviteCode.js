// Join-Codes: 8 Zeichen, formatieren, prüfen

export const CODE_LENGTH = 8;
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// '7k4p-2mxq' → '7K4P2MXQ'
export function normalizeCode(text) {
  return String(text ?? '')
    .toUpperCase()
    .replace(/[\s\-–—]/g, '')
    .slice(0, CODE_LENGTH);
}

// Code vollständig und gültig?
export function isCompleteCode(text) {
  const code = normalizeCode(text);
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
}

// QR-Inhalt → Code oder null
export function codeFromQr(data) {
  const code = String(data ?? '').trim().toUpperCase().replace(/[\s\-–—]/g, '');
  return isCompleteCode(code) && code.length === CODE_LENGTH ? code : null;
}

// Anzeige: '7K4P – 2MXQ'
export function formatCode(code) {
  const c = normalizeCode(code);
  return c.length > 4 ? `${c.slice(0, 4)} – ${c.slice(4)}` : c;
}

// Teilen/Kopieren: '7K4P-2MXQ'
export function shareCode(code) {
  const c = normalizeCode(code);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}

// Text fürs Teilen-Menü
export function shareMessage(groupName, code) {
  return `Join "${groupName}" on SettlUp with the code ${shareCode(code)}`;
}

// „Valid for 7 days“
export function validForText(expiresAt, now = Date.now()) {
  const ms = Date.parse(expiresAt) - now;
  if (!(ms > 0)) return 'Expired';
  const days = Math.max(1, Math.round(ms / 86400000));
  return days === 1 ? 'Valid for 1 day' : `Valid for ${days} days`;
}
