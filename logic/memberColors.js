/**
 * memberColors.js
 * Feste Avatar-Farben pro Person (Change add-groups). Die angemeldete Person ist immer
 * Primärfarbe, alle anderen bekommen der Reihe nach eine Farbe aus Figma 02.
 * fix-emulator-findings: '#5B5BD6' ist raus, weil es neben OWN_COLOR im Pie kaum zu unterscheiden war.
 */

export const OWN_COLOR = '#4F46E5';
export const PALETTE = ['#BE4B6E', '#C27A2C', '#3B6FB6', '#3E8E63', '#0F766E', '#B45309'];

/**
 * @param {string[]} userIds alle Personen in der Reihenfolge, in der sie zuerst vorkommen
 * @param {string} currentUserId
 * @returns {Record<string, string>} Farbe pro Person
 */
export function assignColors(userIds, currentUserId) {
  const result = {};
  let next = 0;
  for (const id of userIds) {
    if (result[id]) continue;
    if (id === currentUserId) {
      result[id] = OWN_COLOR;
    } else {
      result[id] = PALETTE[next % PALETTE.length];
      next += 1;
    }
  }
  return result;
}
