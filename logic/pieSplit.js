// Split „Pie“: ganze Prozente, Summe 100, Grenzen zwischen Stücken

export const MIN_PERCENT = 1;

// gleiche Prozente, Rest an die ersten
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

// Prozente → Grenzen
export function boundariesFromPercents(memberIds, percents) {
  const boundaries = [];
  let sum = 0;
  for (let i = 0; i < memberIds.length - 1; i += 1) {
    sum += percents[memberIds[i]] ?? 0;
    boundaries.push(sum);
  }
  return boundaries;
}

// Grenzen → Prozente
export function percentsFromBoundaries(memberIds, boundaries) {
  const edges = [0, ...boundaries, 100];
  const result = {};
  memberIds.forEach((id, i) => {
    result[id] = edges[i + 1] - edges[i];
  });
  return result;
}

// Grenze verschieben (Mindestanteil MIN_PERCENT)
export function moveBoundary(boundaries, index, value) {
  const lower = (index === 0 ? 0 : boundaries[index - 1]) + MIN_PERCENT;
  const upper = (index === boundaries.length - 1 ? 100 : boundaries[index + 1]) - MIN_PERCENT;
  const clamped = Math.min(upper, Math.max(lower, Math.round(value)));
  return boundaries.map((b, i) => (i === index ? clamped : b));
}

// Fingerposition → Prozent (oben 0, im Uhrzeigersinn)
export function angleToPercent(dx, dy) {
  let angle = Math.atan2(dx, -dy);
  if (angle < 0) angle += 2 * Math.PI;
  return (angle / (2 * Math.PI)) * 100;
}

// Punkt auf dem Kreis für Prozentwert
export function percentToPoint(percent, radius, cx = 0, cy = 0) {
  const angle = (percent / 100) * 2 * Math.PI;
  return { x: cx + radius * Math.sin(angle), y: cy - radius * Math.cos(angle) };
}

// SVG-Pfad eines Ringstücks von startPct bis endPct
export function ringSlicePath(startPct, endPct, center, outer, inner) {
  // voller Kreis nicht als ein Bogen möglich
  const end = endPct - startPct >= 100 ? startPct + 99.999 : endPct;
  const large = end - startPct > 50 ? 1 : 0;
  const o1 = percentToPoint(startPct, outer, center, center);
  const o2 = percentToPoint(end, outer, center, center);
  const i2 = percentToPoint(end, inner, center, center);
  const i1 = percentToPoint(startPct, inner, center, center);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outer} ${outer} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i2.x} ${i2.y}`,
    `A ${inner} ${inner} 0 ${large} 0 ${i1.x} ${i1.y}`,
    'Z',
  ].join(' ');
}

// nächste Grenze zu Prozentwert, sonst -1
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
