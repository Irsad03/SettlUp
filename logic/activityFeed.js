/**
 * activityFeed.js
 * Tab „Activity“ (Figma 20): Verlauf aller eigenen Gruppen aus den vorhandenen Daten.
 * - Ausgaben: wer sie angelegt hat (`createdBy`, sonst Zahler), Zeit aus `createdAt`
 * - Zahlungen: „Lisa paid you €64.20“, Zeit aus `createdAt` (ohne Zeit nicht gelistet)
 * - Mitglieder: „Jonas joined WG Dornbirn“ bzw. „created“ für den Ersteller, Zeit aus `joinedAt`
 * Geänderte und gelöschte Einträge kennt die Datenbank nicht; gelöschte fehlen einfach.
 * Reine Funktionen ohne UI. Beträge in ganzen Cent.
 * improve-lists-and-invites: groupActivityByGroup für die Ansicht „By group“.
 * Spec: openspec/specs/activity/spec.md
 */
import { formatMoney } from './formatMoney';
import { dayHeading, myPart, toDateKey } from './expenseList';

export const ACTIVITY_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'expenses', label: 'Expenses' },
  { value: 'payments', label: 'Payments' },
  { value: 'members', label: 'Members' },
];

const KIND_OF_FILTER = { expenses: 'expense', payments: 'payment', members: 'member' };

function toMillis(value) {
  if (typeof value === 'number') return value > 0 ? value : null;
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : ms;
}

/** Ausgabe ohne Zeitstempel: Mittag des Ausgabentags (lokale Zeit). */
function noonOf(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0).getTime();
}

/**
 * Alle Einträge aller Gruppen, neueste zuerst.
 * @returns {{ id, kind, at, groupId, groupName, currency, actorId, expense?, payment?, created? }[]}
 */
export function buildActivity(groups) {
  const entries = [];
  for (const group of groups) {
    const base = { groupId: group.id, groupName: group.name, currency: group.currency };
    for (const expense of group.expenses ?? []) {
      entries.push({
        ...base,
        id: `expense-${expense.id}`,
        kind: 'expense',
        at: toMillis(expense.createdAt) ?? noonOf(expense.spentAt),
        actorId: expense.createdBy ?? expense.paidBy,
        expense,
      });
    }
    for (const payment of group.settlements ?? []) {
      const at = toMillis(payment.createdAt);
      if (at === null) continue;
      entries.push({
        ...base,
        id: `payment-${payment.id}`,
        kind: 'payment',
        at,
        actorId: payment.from,
        payment,
      });
    }
    for (const [userId, joinedAt] of Object.entries(group.joinedAt ?? {})) {
      const at = toMillis(joinedAt);
      if (at === null) continue;
      entries.push({
        ...base,
        id: `member-${group.id}-${userId}`,
        kind: 'member',
        at,
        actorId: userId,
        created: userId === group.createdBy,
      });
    }
  }
  return entries.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
}

/** @param {'all'|'expenses'|'payments'|'members'} filter */
export function filterActivity(entries, filter) {
  const kind = KIND_OF_FILTER[filter];
  return kind ? entries.filter((e) => e.kind === kind) : entries;
}

/** Abschnitte „Today“, „Yesterday“, „12 Jun“ für die SectionList. */
export function groupActivityByDay(entries, now = new Date()) {
  const todayKey = toDateKey(now);
  const sections = [];
  for (const entry of entries) {
    const key = toDateKey(new Date(entry.at));
    const last = sections[sections.length - 1];
    if (last && last.dateKey === key) last.data.push(entry);
    else sections.push({ title: dayHeading(key, todayKey), dateKey: key, data: [entry] });
  }
  return sections;
}

/**
 * Ansicht „By group“: ein Abschnitt pro Gruppe mit Einträgen, in der Reihenfolge von
 * „Your groups“. Offene Gruppen listen ihre Einträge (schon neueste zuerst), geschlossene keine.
 * @param {Record<string, boolean>} open welche Gruppen aufgeklappt sind
 * @returns {{ groupId, title, icon, count, open, data: object[] }[]}
 */
export function groupActivityByGroup(entries, groups, open = {}) {
  const sections = [];
  for (const group of groups) {
    const own = entries.filter((e) => e.groupId === group.id);
    if (own.length === 0) continue;
    const isOpen = !!open[group.id];
    sections.push({
      groupId: group.id,
      title: group.name,
      icon: group.icon,
      count: own.length,
      open: isOpen,
      data: isOpen ? own : [],
    });
  }
  return sections;
}

/** Zweite Zeile in „By group“: „Today · 19:42“, „12 Jun · 19:42“. */
export function activityDayTime(at, now = new Date()) {
  return `${dayHeading(toDateKey(new Date(at)), toDateKey(now))} · ${activityTime(at)}`;
}

/** "19:42" in lokaler Zeit */
export function activityTime(at) {
  const date = new Date(at);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/**
 * Was die Zeile zeigt.
 * @returns {{ sentence: string, detail: string, amountText: string|null, amountWord: string|null, tone: 'positive'|'negative'|'neutral' }}
 */
export function activityText(entry, userId, people) {
  const name = (id, subject = true) => {
    if (id === userId) return subject ? 'You' : 'you';
    return people?.[id]?.name ?? (subject ? 'Someone' : 'someone');
  };
  const money = (cents, signed = false) => formatMoney(cents, { currency: entry.currency, signed });
  const detail = `${entry.groupName} · ${activityTime(entry.at)}`;
  const result = { detail, amountText: null, amountWord: null, tone: 'neutral' };

  if (entry.kind === 'expense') {
    const { expense } = entry;
    const part = myPart(expense, userId);
    const sentence = `${name(entry.actorId)} added ${expense.title}`;
    if (part.kind === 'owe') {
      return { ...result, sentence, amountText: money(-part.cents), amountWord: 'you owe', tone: 'negative' };
    }
    if (part.kind === 'lent') {
      return { ...result, sentence, amountText: money(part.cents, true), amountWord: 'you lent', tone: 'positive' };
    }
    if (part.kind === 'own') {
      return { ...result, sentence, amountText: money(expense.amountCents), amountWord: 'only you' };
    }
    return { ...result, sentence, amountText: money(expense.amountCents) };
  }

  if (entry.kind === 'payment') {
    const { from, to, amountCents } = entry.payment;
    const sentence = `${name(from)} paid ${name(to, false)} ${money(amountCents)}`;
    if (from === userId) {
      return { ...result, sentence, amountText: money(-amountCents), amountWord: 'sent', tone: 'negative' };
    }
    if (to === userId) {
      return { ...result, sentence, amountText: money(amountCents, true), amountWord: 'received', tone: 'positive' };
    }
    return { ...result, sentence, amountText: money(amountCents) };
  }

  const verb = entry.created ? 'created' : 'joined';
  return { ...result, sentence: `${name(entry.actorId)} ${verb} ${entry.groupName}` };
}
