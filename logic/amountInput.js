// Ziffernfeld: Betrag als Text, Umrechnung in Cent

export const MAX_INTEGER_DIGITS = 7;

// Tastendruck auf Text anwenden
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

// "96" → 9600, "58.4" → 5840, "" → 0
export function textToCents(text) {
  if (!text) return 0;
  const [integerPart, decimals = ''] = text.split('.');
  const euros = Number(integerPart || '0');
  const cents = Number(decimals.padEnd(2, '0').slice(0, 2));
  return euros * 100 + cents;
}

// 9600 → "96" (zum Bearbeiten)
export function centsToText(cents) {
  if (!cents) return '';
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? String(euros) : `${euros}.${String(rest).padStart(2, '0')}`;
}
