// Supabase: Join-Codes, Vorschau, Beitreten
import { requireSupabase } from './supabase';
import { normalizeCode } from '../logic/inviteCode';
import { serviceError } from '../logic/errorMessages';

export const INVALID_CODE = 'This code is not valid or has expired.';
function fail(error, what) {
  const message = String(error?.message ?? '').toLowerCase();
  if (message.includes('invalid or expired code')) throw new Error(INVALID_CODE);
  throw serviceError(error, what);
}

function toInvite(data) {
  return { code: data.code, expiresAt: data.expires_at, isAdmin: Boolean(data.is_admin) };
}

// Code der Gruppe laden
export async function getInviteCode(groupId) {
  const { data, error } = await requireSupabase().rpc('get_invite_code', { p_group_id: groupId });
  if (error) fail(error, 'load the join code');
  return toInvite(data);
}

// neuer Code (Admin)
export async function resetInviteCode(groupId) {
  const { data, error } = await requireSupabase().rpc('reset_invite_code', { p_group_id: groupId });
  if (error) fail(error, 'reset the code');
  return toInvite(data);
}

// Vorschau, null bei ungültigem Code
export async function previewGroup(code) {
  const { data, error } = await requireSupabase().rpc('preview_group_by_code', {
    p_code: normalizeCode(code),
  });
  if (error) fail(error, 'check the code');
  if (!data) return null;
  return {
    groupId: data.group_id,
    name: data.name,
    icon: data.icon,
    invitedBy: data.invited_by,
    memberCount: data.member_count,
    memberNames: data.member_names ?? [],
    alreadyMember: Boolean(data.already_member),
  };
}

// beitreten, gibt die Gruppen-ID zurück
export async function joinGroup(code) {
  const { data, error } = await requireSupabase().rpc('join_group_with_code', {
    p_code: normalizeCode(code),
  });
  if (error) fail(error, 'join the group');
  return data;
}
