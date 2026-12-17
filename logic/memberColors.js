// Avatar-Farben: eigene Primärfarbe, Rest der Reihe nach

export const OWN_COLOR = '#4F46E5';
export const PALETTE = ['#BE4B6E', '#C27A2C', '#3B6FB6', '#3E8E63', '#0F766E', '#B45309'];

// Farbe pro Person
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
