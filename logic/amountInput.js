/**
 * amountInput.js
 * Logik des Ziffernfelds in „New expense“ (Figma 11). Der Betrag wird als Text getippt
 * („96“, „58.4“) und erst beim Speichern in ganze Cent umgerechnet.
 * Spec: openspec/changes/add-expenses/specs/expenses/spec.md
 */

export const MAX_INTEGER_DIGITS = 7;

/**
 * Wendet einen Tastendruck auf den bisherigen Text an.
 * @param {string} text bisheriger Text, z. B. "96"
 * @param {string} key "0"–"9", "." oder "⌫"
 * @returns {string} neuer Text
 */
export function pressKey(text, key) {
  if (key === '⌫') return text.slice(0, -1);

  if (key === '.') {
    if (text.includes('.')) return text;
    return text === '' ? '0.' : `${text}.`;
  }

  if (!/^[0-9]$/.test(key)) return text;

  const [integerPart, decimals] = text.split('.');
  if (decimals !== undefined) {
    return decimals.length >= 2 ? text : text + key;
  }
  if (integerPart === '0') return key;
  if (integerPart.length >= MAX_INTEGER_DIGITS) return text;
  return text + key;
}

/** "96" → 9600, "58.4" → 5840, "" → 0 */
export function textToCents(text) {
  if (!text) return 0;
  const [integerPart, decimals = ''] = text.split('.');
  const euros = Number(integerPart || '0');
  const cents = Number(decimals.padEnd(2, '0').slice(0, 2));
  return euros * 100 + cents;
}

/** 9600 → "96", 5840 → "58.40", 0 → "" (zum Vorbefüllen beim Bearbeiten) */
export function centsToText(cents) {
  if (!cents) return '';
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? String(euros) : `${euros}.${String(rest).padStart(2, '0')}`;
}
