// Betrag aufteilen: gleich, Prozent, Posten

function assertCents(amountCents) {
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    throw new Error('amountCents must be a non-negative integer');
  }
}

// nach Gewichten verteilen, Rest-Cents an die ersten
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

// Equal: gleichmäßig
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

// Pie: nach Prozent (Summe 100)
export function splitByPercent(amountCents, percents) {
  assertCents(amountCents);
  const entries = Object.entries(percents).map(([memberId, weight]) => ({ memberId, weight }));
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (Math.abs(total - 100) > 1e-9) {
    throw new Error(`percentages must add up to 100, got ${total}`);
  }
  return distributeByWeight(amountCents, entries);
}

// Items: Posten auf zugewiesene Personen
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

// kleinster und größter Anteil („per person“)
export function shareRange(shares) {
  const values = Object.values(shares);
  if (values.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...values), max: Math.max(...values) };
}
