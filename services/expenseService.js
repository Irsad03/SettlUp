/**
 * expenseService.js
 * Ausgaben laden, speichern und löschen über die Tabelle `expenses` in Supabase
 * (Change add-expense-storage). Eine Ausgabe ist eine Zeile, die Anteile stehen als JSON darin;
 * Speichern ist deshalb ein einziger insert/update. Wer lesen und schreiben darf, regelt RLS;
 * dass die Anteile genau den Betrag ergeben und nur Mitglieder vorkommen, prüft ein Trigger.
 * In Tests ersetzt services/__mocks__/expenseService.js diese Datei.
 * SQL: supabase/migrations/20261209120000_add_expenses.sql
 * Spec: openspec/changes/add-expense-storage/specs/expenses/spec.md
 */
import { requireSupabase } from './supabase';
import { expenseFromRow, expenseToRow, expensesByGroup } from '../logic/expenseRows';

function fail(error, what) {
  const message = String(error?.message ?? '');
  if (message.toLowerCase().includes('fetch') || message.toLowerCase().includes('network')) {
    throw new Error('No connection to the server. Check your internet.');
  }
  throw new Error(`Could not ${what}. ${message}`.trim());
}

/**
 * @param {string[]} groupIds
 * @returns {Promise<Record<string, object[]>>} groupId -> Ausgaben im App-Format
 */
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

/**
 * Legt eine Ausgabe an (ohne `existingId`) oder ändert sie.
 * @returns {Promise<object>} gespeicherte Ausgabe im App-Format
 */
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
