/**
 * Mock von services/expenseService.js für Jest (Change add-expense-storage).
 * Startet mit den Ausgaben der Beispielgruppen aus Figma 02/06 (store/mockData.js) und merkt sich
 * Änderungen bis zum nächsten __reset(). __failNext('...') lässt den nächsten Aufruf mit dieser
 * Meldung scheitern (z. B. kein Internet).
 */
import { groups as figmaGroups } from '../../store/mockData';

const clone = (value) => JSON.parse(JSON.stringify(value));

let stored = null;
let nextId = 1;
let nextError = null;

function all() {
  if (!stored) {
    stored = Object.fromEntries(figmaGroups.map((g) => [g.id, clone(g.expenses)]));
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
  fetchExpenses.mockClear();
  saveExpense.mockClear();
  deleteExpense.mockClear();
}

export function __failNext(message) {
  nextError = message;
}

export function __stored() {
  return clone(all());
}

export const fetchExpenses = jest.fn(async (groupIds) => {
  maybeFail();
  const data = all();
  return Object.fromEntries(groupIds.map((id) => [id, clone(data[id] ?? [])]));
});

export const saveExpense = jest.fn(async (groupId, expense, existingId = null) => {
  maybeFail();
  const data = all();
  const list = data[groupId] ?? (data[groupId] = []);
  const saved = clone({
    ...expense,
    id: existingId ?? `expense-${nextId++}`,
    createdAt: expense.createdAt ?? Date.now(),
  });
  if (saved.splitMode !== 'pie') delete saved.percents;
  if (saved.splitMode !== 'items') delete saved.items;
  const index = list.findIndex((e) => e.id === saved.id);
  if (index >= 0) list[index] = saved;
  else list.push(saved);
  return clone(saved);
});

export const deleteExpense = jest.fn(async (expenseId) => {
  maybeFail();
  const data = all();
  for (const id of Object.keys(data)) {
    data[id] = data[id].filter((e) => e.id !== expenseId);
  }
});
