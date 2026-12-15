/**
 * Mock von services/receiptService.js für Jest (Change add-receipt-photos).
 * Merkt sich nichts Eigenes; der Pfad landet über den ExpenseStore in der Ausgabe.
 * __failNext() lässt das nächste Hochladen scheitern.
 */
let failNext = false;

export function __reset() {
  failNext = false;
  attachReceipt.mockClear();
  detachReceipt.mockClear();
  removeReceiptFile.mockClear();
  receiptUrl.mockClear();
}

export function __failNext() {
  failNext = true;
}

export function receiptPath(groupId, expenseId) {
  return `${groupId}/${expenseId}.jpg`;
}

export const attachReceipt = jest.fn(async (groupId, expenseId) => {
  if (failNext) {
    failNext = false;
    throw new Error('Network request failed');
  }
  return receiptPath(groupId, expenseId);
});

export const detachReceipt = jest.fn(async () => {});

export const removeReceiptFile = jest.fn(async () => {});

export const receiptUrl = jest.fn(async (path) => `https://storage.test/${path}?token=t`);
