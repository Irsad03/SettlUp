/**
 * settlementService.js
 * Ausgleichszahlungen laden, eintragen („Mark as paid“) und rückgängig machen (Change
 * add-balances-screen). Eintragen und Undo laufen über die Funktionen mark_as_paid und
 * undo_settlement in Supabase, die prüfen, wer das darf. In Tests ersetzt
 * services/__mocks__/settlementService.js diese Datei.
 * SQL: supabase/migrations/20261209140000_add_settlements.sql
 * Spec: openspec/changes/add-balances-screen/specs/group-balances/spec.md
 */
import { requireSupabase } from './supabase';
import { settlementFromRow, settlementsByGroup } from '../logic/settlementRows';

export const NO_CONNECTION = 'No connection to the server. Check your internet.';

function fail(error, what) {
  const message = String(error?.message ?? '');
  const lower = message.toLowerCase();
  if (lower.includes('fetch') || lower.includes('network')) throw new Error(NO_CONNECTION);
  throw new Error(`Could not ${what}. ${message}`.trim());
}

/** @returns {Promise<Record<string, object[]>>} Zahlungen je Gruppe, älteste zuerst */
export async function fetchSettlements(groupIds) {
  if (groupIds.length === 0) return {};
  const { data, error } = await requireSupabase()
    .from('settlements')
    .select('*')
    .in('group_id', groupIds)
    .order('created_at', { ascending: true });
  if (error) fail(error, 'load the payments');
  return settlementsByGroup(data ?? [], groupIds);
}

/** Trägt einen Vorschlag `{ from, to, amountCents }` als bezahlt ein. */
export async function markAsPaid(groupId, payment) {
  const { data, error } = await requireSupabase().rpc('mark_as_paid', {
    p_group_id: groupId,
    p_from: payment.from,
    p_to: payment.to,
    p_amount_cents: payment.amountCents,
  });
  if (error) fail(error, 'record the payment');
  return settlementFromRow(data);
}

/** Nur für die Person, die eingetragen hat, innerhalb von 5 Minuten. */
/** fix-emulator-findings: Zahlung jederzeit löschen (Zahler, Empfänger oder wer sie eingetragen hat). */
export async function deleteSettlement(id) {
  const { error } = await requireSupabase().rpc('delete_settlement', { p_id: id });
  if (error) fail(error, 'delete the payment');
}

export async function undoSettlement(id) {
  const { error } = await requireSupabase().rpc('undo_settlement', { p_id: id });
  if (error) fail(error, 'undo the payment');
}
