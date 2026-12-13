/**
 * splitAmount.js
 * Teilt einen Betrag (in ganzen Cent) auf Mitglieder auf: gleichmäßig, nach Prozent
 * oder nach Posten. Die Anteile ergeben immer exakt den Gesamtbetrag; Rundungsreste
 * gehen an die ersten Mitglieder der Liste.
 * Spec: openspec/changes/add-settle-up-engine/specs/balances-settlement/spec.md
 */

function assertCents(amountCents) {
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    throw new Error('amountCents must be a non-negative integer');
  }
}

/**
 * Verteilt einen Betrag nach Gewichten. Jeder bekommt den abgerundeten Anteil,
 * die übrigen Cent gehen der Reihe nach an die ersten Einträge.
 * @param {number} amountCents
 * @param {{ memberId: string, weight: number }[]} entries
 * @returns {Record<string, number>} memberId -> Cent
 */
function distributeByWeight(amountCents, entries) {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) {
    throw new Error('weights must add up to more than zero');
  }

  const shares = {};
  let assigned = 0;
  for (const entry of entries) {
    const share = Math.floor((amountCents * entry.weight) / totalWeight);
    shares[entry.memberId] = (shares[entry.memberId] ?? 0) + share;
    assigned += share;
  }

  let leftover = amountCents - assigned;
  for (let i = 0; leftover > 0; i = (i + 1) % entries.length) {
    if (entries[i].weight > 0) {
      shares[entries[i].memberId] += 1;
      leftover -= 1;
    }
  }
  return shares;
}

/**
 * Gleichmäßige Aufteilung (Figma 16 Split – Equal).
 * @param {number} amountCents
 * @param {string[]} memberIds
 * @returns {Record<string, number>}
 */
export function splitEqual(amountCents, memberIds) {
  assertCents(amountCents);
  if (memberIds.length === 0) {
    throw new Error('at least one member is required');
  }
  return distributeByWeight(
    amountCents,
    memberIds.map((memberId) => ({ memberId, weight: 1 })),
  );
}

/**
 * Aufteilung nach Prozent (Figma 17 Split – Pie). Die Prozente müssen 100 ergeben.
 * @param {number} amountCents
 * @param {Record<string, number>} percents memberId -> Prozent
 * @returns {Record<string, number>}
 */
export function splitByPercent(amountCents, percents) {
  assertCents(amountCents);
  const entries = Object.entries(percents).map(([memberId, weight]) => ({ memberId, weight }));
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (Math.abs(total - 100) > 1e-9) {
    throw new Error(`percentages must add up to 100, got ${total}`);
  }
  return distributeByWeight(amountCents, entries);
}

/**
 * Aufteilung nach Posten (Figma 18 Split – Items). Jeder Posten wird gleichmäßig auf
 * die zugewiesenen Personen verteilt. Ein Posten ohne Person wird abgelehnt.
 * @param {{ name: string, amountCents: number, assignedTo: string[] }[]} items
 * @returns {Record<string, number>}
 */
export function splitByItems(items) {
  const shares = {};
  for (const item of items) {
    if (item.assignedTo.length === 0) {
      throw new Error(`item "${item.name}" is not assigned to anyone`);
    }
    const itemShares = splitEqual(item.amountCents, item.assignedTo);
    for (const [memberId, cents] of Object.entries(itemShares)) {
      shares[memberId] = (shares[memberId] ?? 0) + cents;
    }
  }
  return shares;
}

/**
 * Kleinster und größter Anteil (Figma 16 Kopfzeile „per person“). Bei €100.00 auf 3 Personen
 * sind das 3333 und 3334 Cent, damit die Kopfzeile zu den Anteilen in der Liste passt.
 * @param {Record<string, number>} shares memberId -> Cent
 * @returns {{ min: number, max: number }} beide 0, wenn es keine Anteile gibt
 */
export function shareRange(shares) {
  const values = Object.values(shares);
  if (values.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...values), max: Math.max(...values) };
}
