/**
 * Mock von services/settlementService.js für Jest (Change add-balances-screen).
 * Startet mit den Zahlungen der Beispielgruppen (store/mockData.js, Mallorca Trip ergibt die
 * Salden aus Figma 08) und merkt sich Änderungen bis zum nächsten __reset().
 * __failNext('...') lässt den nächsten Aufruf scheitern, __setSettlements(groupId, list) setzt
 * die Zahlungen einer Gruppe.
 */
import { groups as figmaGroups } from '../../store/mockData';

export const NO_CONNECTION = 'No connection to the server. Check your internet.';

const clone = (value) => JSON.parse(JSON.stringify(value));

let stored = null;
let nextId = 1;
let nextError = null;

function all() {
  if (!stored) {
    stored = Object.fromEntries(
      figmaGroups.map((g) => [
        g.id,
        (g.settlements ?? []).map((s, i) => ({ id: `${g.id}-settlement-${i + 1}`, createdBy: null, ...clone(s) })),
      ]),
    );
  }
  return stored;
}

function maybeFail() {
  if (nextError) {
    const message = nextError;
    nextError = null;
    throw new Error(message);
  }
}

export function __reset() {
  stored = null;
  nextId = 1;
  nextError = null;
  fetchSettlements.mockClear();
  markAsPaid.mockClear();
  undoSettlement.mockClear();
  deleteSettlement.mockClear();
}

export function __failNext(message) {
  nextError = message;
}

export function __setSettlements(groupId, list) {
  all()[groupId] = clone(list);
}

export function __stored() {
  return clone(all());
}

export const fetchSettlements = jest.fn(async (groupIds) => {
  maybeFail();
  const data = all();
  return Object.fromEntries(groupIds.map((id) => [id, clone(data[id] ?? [])]));
});

export const markAsPaid = jest.fn(async (groupId, payment) => {
  maybeFail();
  const data = all();
  const saved = {
    id: `settlement-${nextId++}`,
    from: payment.from,
    to: payment.to,
    amountCents: payment.amountCents,
    createdBy: 'you',
    createdAt: new Date().toISOString(),
  };
  (data[groupId] ??= []).push(saved);
  return clone(saved);
});

export const deleteSettlement = jest.fn(async (id) => {
  maybeFail();
  const data = all();
  for (const groupId of Object.keys(data)) {
    data[groupId] = data[groupId].filter((s) => s.id !== id);
  }
});

export const undoSettlement = jest.fn(async (id) => {
  maybeFail();
  const data = all();
  for (const groupId of Object.keys(data)) {
    data[groupId] = data[groupId].filter((s) => s.id !== id);
  }
});
