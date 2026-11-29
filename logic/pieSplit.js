/**
 * pieSplit.js
 * Logik des Tortendiagramms in „Split it – Pie“ (Figma 17). Die Anteile sind ganze Prozent
 * und ergeben immer 100. Intern werden sie als Grenzen zwischen den Stücken gespeichert:
 * Die Grenze oben (0 %) ist fest, die anderen lassen sich ziehen.
 * Spec: openspec/changes/add-unequal-splits/specs/expense-splitting/spec.md
 */

export const MIN_PERCENT = 1;

/** Gleiche ganze Prozente, Rest an die ersten: 3 Personen → 34, 33, 33 */
export function equalPercents(memberIds) {
  const result = {};
  if (memberIds.length === 0) return result;
  const base = Math.floor(100 / memberIds.length);
  let rest = 100 - base * memberIds.length;
  for (const id of memberIds) {
    result[id] = base + (rest > 0 ? 1 : 0);
    rest -= 1;
  }
  return result;
}

/** {you: 30, anna: 30, lisa: 20, max: 20} → [30, 60, 80] (Grenzen zwischen den Stücken) */
export function boundariesFromPercents(memberIds, percents) {
  const boundaries = [];
  let sum = 0;
  for (let i = 0; i < memberIds.length - 1; i += 1) {
    sum += percents[memberIds[i]] ?? 0;
    boundaries.push(sum);
  }
  return boundaries;
}

/** Umkehrung von boundariesFromPercents */
export function percentsFromBoundaries(memberIds, boundaries) {
  const edges = [0, ...boundaries, 100];
  const result = {};
  memberIds.forEach((id, i) => {
    result[id] = edges[i + 1] - edges[i];
  });
  return result;
}

/**
 * Verschiebt eine Grenze auf `value` Prozent. Jedes Stück behält mindestens MIN_PERCENT.
 * @returns {number[]} neue Grenzen
 */
export function moveBoundary(boundaries, index, value) {
  const lower = (index === 0 ? 0 : boundaries[index - 1]) + MIN_PERCENT;
  const upper = (index === boundaries.length - 1 ? 100 : boundaries[index + 1]) - MIN_PERCENT;
  const clamped = Math.min(upper, Math.max(lower, Math.round(value)));
  return boundaries.map((b, i) => (i === index ? clamped : b));
}

/**
 * Wandelt eine Fingerposition relativ zur Mitte in Prozent um: oben 0, im Uhrzeigersinn.
 * @param {number} dx Abstand nach rechts
 * @param {number} dy Abstand nach unten
 */
export function angleToPercent(dx, dy) {
  let angle = Math.atan2(dx, -dy);
  if (angle < 0) angle += 2 * Math.PI;
  return (angle / (2 * Math.PI)) * 100;
}

/** Punkt auf dem Kreis für einen Prozentwert (für Griffe, Beschriftung, Avatare). */
export function percentToPoint(percent, radius, cx = 0, cy = 0) {
  const angle = (percent / 100) * 2 * Math.PI;
  return { x: cx + radius * Math.sin(angle), y: cy - radius * Math.cos(angle) };
}

/** Index der Grenze, die einem Prozentwert am nächsten liegt, oder -1 wenn weiter als `maxDistance`. */
export function nearestBoundary(boundaries, percent, maxDistance = 8) {
  let best = -1;
  let bestDistance = Infinity;
  boundaries.forEach((b, i) => {
    const distance = Math.abs(b - percent);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  });
  return bestDistance <= maxDistance ? best : -1;
}
