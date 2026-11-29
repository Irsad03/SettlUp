/**
 * formatMoney.js
 * Formatiert Cent-Beträge wie in Figma: „€96.00“, „€1,248.60“, mit Vorzeichen
 * „+€64.20“ und „−€12.50“ (typografisches Minus U+2212).
 */

const SYMBOLS = { EUR: '€', USD: '$', GBP: '£', CHF: 'CHF ' };
const MINUS = '−';

/**
 * @param {number} cents ganzzahliger Betrag in Cent
 * @param {{ currency?: string, signed?: boolean }} [options]
 */
export function formatMoney(cents, { currency = 'EUR', signed = false } = {}) {
  if (!Number.isInteger(cents)) {
    throw new Error('cents must be an integer');
  }
  const symbol = SYMBOLS[currency] ?? `${currency} `;
  const abs = Math.abs(cents);
  const euros = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const rest = String(abs % 100).padStart(2, '0');
  const body = `${symbol}${euros}.${rest}`;

  if (cents < 0) return `${MINUS}${body}`;
  if (signed && cents > 0) return `+${body}`;
  return body;
}
