/**
 * Mock von services/inviteService.js für Jest (Change add-group-invites).
 * „Mallorca Trip“ hat den Code 7K4P2MXQ (Figma 04), Emanuel ist dort Admin. Beitreten trägt die
 * Gruppe über den groupService-Mock wieder in „Your groups“ ein.
 * __failNext(message) lässt den nächsten Aufruf scheitern, __setAdmin(false) zeigt die Sicht
 * eines normalen Mitglieds.
 */
import { groups as figmaGroups } from '../../store/mockData';

export const INVALID_CODE = 'This code is not valid or has expired.';
export const NO_CONNECTION = 'No connection to the server. Check your internet.';

const IN_SEVEN_DAYS = () => new Date(Date.now() + 7 * 86400000).toISOString();
const normalize = (code) => String(code ?? '').toUpperCase().replace(/[\s\-–—]/g, '');

let codes;
let isAdmin;
let nextError;
let resets;

export function __reset() {
  codes = { 'mallorca-trip': '7K4P2MXQ' };
  isAdmin = true;
  nextError = null;
  resets = 0;
  getInviteCode.mockClear();
  resetInviteCode.mockClear();
  previewGroup.mockClear();
  joinGroup.mockClear();
}

export function __failNext(message) {
  nextError = message;
}

export function __setAdmin(value) {
  isAdmin = value;
}

function maybeFail() {
  if (nextError) {
    const message = nextError;
    nextError = null;
    throw new Error(message);
  }
}

function groupIdFor(code) {
  return Object.keys(codes).find((id) => codes[id] === normalize(code)) ?? null;
}

export const getInviteCode = jest.fn(async (groupId) => {
  maybeFail();
  if (!codes[groupId]) codes[groupId] = 'QRST2345';
  return { code: codes[groupId], expiresAt: IN_SEVEN_DAYS(), isAdmin };
});

export const resetInviteCode = jest.fn(async (groupId) => {
  maybeFail();
  if (!isAdmin) throw new Error('Could not reset the code. Only the admin can reset the code');
  resets += 1;
  codes[groupId] = ['9HTW3RKE', 'BX7N4PQA', 'Z2M8VCLD'][(resets - 1) % 3];
  return { code: codes[groupId], expiresAt: IN_SEVEN_DAYS(), isAdmin: true };
});

export const previewGroup = jest.fn(async (code) => {
  maybeFail();
  const groupId = groupIdFor(code);
  if (!groupId) return null;
  const group = figmaGroups.find((g) => g.id === groupId);
  const groupService = require('../groupService');
  const mine = groupService.__current();
  return {
    groupId,
    name: group.name,
    icon: group.icon,
    invitedBy: 'Emanuel',
    memberCount: group.members.length,
    memberNames: ['Emanuel', 'Anna', 'Lisa', 'Max'],
    alreadyMember: mine.some((g) => g.id === groupId),
  };
});

export const joinGroup = jest.fn(async (code) => {
  maybeFail();
  const groupId = groupIdFor(code);
  if (!groupId) throw new Error(INVALID_CODE);
  const groupService = require('../groupService');
  const mine = groupService.__current();
  if (!mine.some((g) => g.id === groupId)) {
    const group = figmaGroups.find((g) => g.id === groupId);
    groupService.__setGroups([...mine, JSON.parse(JSON.stringify(group))]);
  }
  return groupId;
});
