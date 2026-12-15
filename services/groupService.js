/**
 * groupService.js
 * Gruppen laden und anlegen über Supabase (Change add-groups). Liefert die Gruppen im
 * Format der Screens (logic/groupRows.js). In Tests ersetzt services/__mocks__/groupService.js diese Datei.
 * Tabellen und RLS: supabase/migrations/20261129130000_add_groups.sql
 * add-group-management: updateGroup, removeMember, leaveGroup, deleteGroup.
 * Spec: openspec/specs/groups/spec.md
 */
import { requireSupabase } from './supabase';
import { groupFromRow, groupsFromRows } from '../logic/groupRows';

const GROUP_FIELDS =
  'id, name, icon, currency, created_by, created_at, group_members(user_id, role, status, joined_at, profiles(id, name))';

function fail(error, what) {
  const message = String(error?.message ?? '');
  if (message.toLowerCase().includes('fetch') || message.toLowerCase().includes('network')) {
    throw new Error('No connection to the server. Check your internet.');
  }
  throw new Error(`Could not ${what}. ${message}`.trim());
}

/** @returns {{ groups: object[], people: Record<string, {name, color}> }} */
export async function fetchGroups(currentUser) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('groups')
    .select(GROUP_FIELDS)
    .order('created_at', { ascending: true });
  if (error) fail(error, 'load your groups');
  return groupsFromRows(data ?? [], currentUser);
}

/** Legt die Gruppe an; die angemeldete Person wird Admin. */
export async function createGroup({ name, icon, currency }, currentUser) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.rpc('create_group', {
    p_name: name.trim(),
    p_icon: icon,
    p_currency: currency,
  });
  if (error) fail(error, 'create the group');
  return groupFromRow({
    ...data,
    group_members: [{ user_id: currentUser.id, role: 'admin', status: 'active', joined_at: data.created_at }],
  });
}

// add-group-management: Funktionen aus supabase/migrations/20261215120000_add_group_management.sql.
// Die Datenbank prüft Admin-Rolle, Saldo 0 und die Währungssperre.

/** Name, Icon und Währung ändern (nur Admin). */
export async function updateGroup(groupId, { name, icon, currency }) {
  const supabase = requireSupabase();
  const { error } = await supabase.rpc('update_group', {
    p_group_id: groupId,
    p_name: name.trim(),
    p_icon: icon,
    p_currency: currency,
  });
  if (error) fail(error, 'save the group');
}

/** Ein anderes Mitglied entfernen (nur Admin, Saldo 0). */
export async function removeMember(groupId, userId) {
  const supabase = requireSupabase();
  const { error } = await supabase.rpc('remove_member', { p_group_id: groupId, p_user_id: userId });
  if (error) fail(error, 'remove the member');
}

/** Die Gruppe verlassen (Saldo 0). */
export async function leaveGroup(groupId) {
  const supabase = requireSupabase();
  const { error } = await supabase.rpc('leave_group', { p_group_id: groupId });
  if (error) fail(error, 'leave the group');
}

/** Die Gruppe für alle löschen (nur Admin). */
export async function deleteGroup(groupId) {
  const supabase = requireSupabase();
  const { error } = await supabase.rpc('delete_group', { p_group_id: groupId });
  if (error) fail(error, 'delete the group');
}
