// Supabase: Ausgaben laden, speichern, löschen
import { requireSupabase } from './supabase';
import { expenseFromRow, expenseToRow, expensesByGroup } from '../logic/expenseRows';

function fail(error, what) {
  const message = String(error?.message ?? '');
  if (message.toLowerCase().includes('fetch') || message.toLowerCase().includes('network')) {
    throw new Error('No connection to the server. Check your internet.');
  }
  throw new Error(`Could not ${what}. ${message}`.trim());
}

// Ausgaben pro Gruppe laden
export async function fetchExpenses(groupIds) {
  if (groupIds.length === 0) return {};
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .in('group_id', groupIds)
    .order('spent_at', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) fail(error, 'load the expenses');
  return expensesByGroup(data ?? [], groupIds);
}

// Ausgabe anlegen oder ändern
export async function saveExpense(groupId, expense, existingId = null) {
  const supabase = requireSupabase();
  const row = expenseToRow(groupId, expense);
  const query = existingId
    ? supabase.from('expenses').update(row).eq('id', existingId)
    : supabase.from('expenses').insert(row);
  const { data, error } = await query.select('*').single();
  if (error) fail(error, 'save the expense');
  return expenseFromRow(data);
}

export async function deleteExpense(expenseId) {
  const supabase = requireSupabase();
  const { error } = await supabase.from('expenses').delete().eq('id', expenseId);
  if (error) fail(error, 'delete the expense');
}
