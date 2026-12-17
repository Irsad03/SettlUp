// Cent → "€96.00", "+€64.20", "−€12.50"

const SYMBOLS = { EUR: '€', USD: '$', GBP: '£', CHF: 'CHF ' };
const MINUS = '−';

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
