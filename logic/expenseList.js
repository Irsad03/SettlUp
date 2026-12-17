// Ausgabenliste: nach Tag gruppieren, Datumstexte, owe/lent

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Date → "2026-06-14"
export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m, d, utc: Date.UTC(y, m - 1, d) };
}

// "2026-06-12" → "12 Jun"
export function formatDay(dateKey, { withYear = false } = {}) {
  const { y, m, d } = parseKey(dateKey);
  return withYear ? `${d} ${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]}`;
}

// Tagesüberschrift: Today, Yesterday, Datum
export function dayHeading(dateKey, todayKey) {
  const diffDays = Math.round((parseKey(todayKey).utc - parseKey(dateKey).utc) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return formatDay(dateKey);
}

// neueste zuerst
export function sortNewestFirst(expenses) {
  return expenses
    .map((expense, index) => ({ expense, index }))
    .sort((a, b) => {
      if (a.expense.spentAt !== b.expense.spentAt) {
        return a.expense.spentAt < b.expense.spentAt ? 1 : -1;
      }
      const createdDiff = (b.expense.createdAt ?? 0) - (a.expense.createdAt ?? 0);
      return createdDiff !== 0 ? createdDiff : a.index - b.index;
    })
    .map(({ expense }) => expense);
}

// neueste zuerst, nach Tag gruppiert
export function groupExpensesByDay(expenses, todayKey = toDateKey()) {
  const sections = [];
  for (const expense of sortNewestFirst(expenses)) {
    const last = sections[sections.length - 1];
    if (last && last.dateKey === expense.spentAt) {
      last.data.push(expense);
    } else {
      sections.push({
        title: dayHeading(expense.spentAt, todayKey),
        dateKey: expense.spentAt,
        data: [expense],
      });
    }
  }
  return sections;
}

// owe/lent/only you für den User
export function myPart(expense, userId) {
  const myShare = expense.shares[userId] ?? 0;
  if (expense.paidBy === userId) {
    const lent = expense.amountCents - myShare;
    return lent > 0 ? { kind: 'lent', cents: lent } : { kind: 'own', cents: myShare };
  }
  return myShare > 0 ? { kind: 'owe', cents: myShare } : { kind: 'none', cents: 0 };
}

// "You paid" / "Anna paid"
export function paidByText(expense, userId, people) {
  if (expense.paidBy === userId) return 'You paid';
  const name = people?.[expense.paidBy]?.name;
  return name ? `${name} paid` : 'Someone paid';
}
