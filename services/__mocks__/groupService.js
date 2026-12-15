/**
 * Mock von services/groupService.js für Jest (Change add-groups).
 * Liefert die Beispielgruppen aus Figma 02 (store/mockData.js). __setGroups([]) simuliert
 * ein neues Konto ohne Gruppen.
 */
import { groups as figmaGroups, people as figmaPeople } from '../../store/mockData';
import { getGroupIcon } from '../../theme/groupIcons';

const clone = (value) => JSON.parse(JSON.stringify(value));

let groups = null;
let nextId = 1;

export function __setGroups(list) {
  groups = list;
}

/** Aktuelle Gruppen des Mocks, ohne Aufruf zu zählen (für den inviteService-Mock). */
export function __current() {
  return clone(groups ?? figmaGroups);
}

export function __reset() {
  groups = null;
  nextId = 1;
  [updateGroup, removeMember, leaveGroup, deleteGroup].forEach((fn) => fn.mockClear());
}

export const fetchGroups = jest.fn(async (currentUser) => {
  const list = groups ?? clone(figmaGroups);
  const people = clone(figmaPeople);
  people[currentUser.id] = { name: currentUser.name, color: '#4F46E5' };
  return { groups: clone(list), people };
});

export const createGroup = jest.fn(async ({ name, icon, currency }, currentUser) => {
  const group = {
    id: `group-${nextId++}`,
    name: name.trim(),
    icon,
    iconColor: getGroupIcon(icon).color,
    currency,
    createdBy: currentUser.id,
    members: [currentUser.id],
    roles: { [currentUser.id]: 'admin' },
    expenses: [],
    settlements: [],
  };
  groups = [...(groups ?? clone(figmaGroups)), group];
  return clone(group);
});

// add-group-management
function changeGroup(groupId, change) {
  groups = (groups ?? clone(figmaGroups)).map((g) => (g.id === groupId ? { ...g, ...change(g) } : g));
}

export const updateGroup = jest.fn(async (groupId, { name, icon, currency }) => {
  changeGroup(groupId, () => ({ name: name.trim(), icon, iconColor: getGroupIcon(icon).color, currency }));
});

export const removeMember = jest.fn(async (groupId, userId) => {
  changeGroup(groupId, (g) => ({ members: g.members.filter((id) => id !== userId) }));
});

export const leaveGroup = jest.fn(async (groupId) => {
  groups = (groups ?? clone(figmaGroups)).filter((g) => g.id !== groupId);
});

export const deleteGroup = jest.fn(async (groupId) => {
  groups = (groups ?? clone(figmaGroups)).filter((g) => g.id !== groupId);
});
