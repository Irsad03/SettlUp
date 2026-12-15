/**
 * groupRows.js
 * Wandelt die Zeilen aus Supabase (groups mit group_members und profiles) in das Format,
 * das die Screens seit add-app-shell nutzen: `members: [userId]` und eine Tabelle
 * `people[userId] = { name, color }` (Change add-groups).
 * add-activity: `joinedAt[userId]` (ISO-Text) für den Verlauf im Tab Activity.
 * fix-emulator-findings: Gleiche Namen verschiedener Personen bekommen eine Nummer („Emanuel 2“).
 * Spec: openspec/specs/groups/spec.md
 */
import { assignColors } from './memberColors';
import { getGroupIcon } from '../theme/groupIcons';

function byJoinDate(a, b) {
  return String(a.joined_at ?? '').localeCompare(String(b.joined_at ?? ''));
}

export function groupFromRow(row) {
  const active = (row.group_members ?? []).filter((m) => (m.status ?? 'active') === 'active');
  active.sort(byJoinDate);
  return {
    id: row.id,
    name: row.name,
    icon: row.icon,
    iconColor: getGroupIcon(row.icon).color,
    currency: row.currency,
    createdBy: row.created_by,
    members: active.map((m) => m.user_id),
    roles: Object.fromEntries(active.map((m) => [m.user_id, m.role])),
    joinedAt: Object.fromEntries(active.filter((m) => m.joined_at).map((m) => [m.user_id, m.joined_at])),
    expenses: [],
    settlements: [],
  };
}

/**
 * @param {object[]} rows Ergebnis von `from('groups').select(... group_members(... profiles(id, name)))`
 * @param {{ id: string, name: string }} currentUser
 */
/**
 * Zweite, dritte … Person mit demselben Namen bekommt „ 2“, „ 3“ angehängt (Reihenfolge wie `order`).
 * Die angemeldete Person steht in `order` vorne und behält ihren Namen.
 */
export function numberSameNames(names, order, currentUserId) {
  const seen = {};
  const done = new Set();
  for (const id of order) {
    if (done.has(id) || !names[id]) continue;
    done.add(id);
    const key = names[id].trim().toLowerCase();
    seen[key] = (seen[key] ?? 0) + 1;
    if (seen[key] > 1 && id !== currentUserId) names[id] = `${names[id]} ${seen[key]}`;
  }
  return names;
}

export function groupsFromRows(rows, currentUser) {
  const names = { [currentUser.id]: currentUser.name };
  const order = [currentUser.id];
  for (const row of rows) {
    for (const member of [...(row.group_members ?? [])].sort(byJoinDate)) {
      order.push(member.user_id);
      if (member.profiles?.name && member.user_id !== currentUser.id) {
        names[member.user_id] = member.profiles.name;
      }
    }
  }
  numberSameNames(names, order, currentUser.id);
  const colors = assignColors(order, currentUser.id);
  const people = {};
  for (const id of Object.keys(colors)) {
    people[id] = { name: names[id] ?? 'Member', color: colors[id] };
  }
  return { groups: rows.map(groupFromRow), people };
}
