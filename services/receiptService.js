/**
 * receiptService.js
 * Belegfotos in Supabase Storage (Change add-receipt-photos): hochladen, anzeigen (signierter Link)
 * und löschen. Der Inhalt des Fotos wird nicht gelesen. Pfad im privaten Bucket `receipts`:
 * `<group_id>/<expense_id>.jpg`; die Spalte `expenses.receipt_path` zeigt darauf.
 * In Tests ersetzt services/__mocks__/receiptService.js diese Datei.
 * SQL: supabase/migrations/20261215130000_add_receipt_photos.sql
 * Spec: openspec/specs/receipt-photos/spec.md
 */
import { requireSupabase } from './supabase';

const BUCKET = 'receipts';
const URL_SECONDS = 60 * 60;

export function receiptPath(groupId, expenseId) {
  return `${groupId}/${expenseId}.jpg`;
}

/**
 * Lädt das Foto von `uri` (lokale Datei vom Image Picker) hoch und hängt es an die Ausgabe.
 * @returns {Promise<string>} Pfad im Bucket
 */
export async function attachReceipt(groupId, expenseId, uri) {
  const supabase = requireSupabase();
  const path = receiptPath(groupId, expenseId);
  const data = await (await fetch(uri)).arrayBuffer();
  const upload = await supabase.storage
    .from(BUCKET)
    .upload(path, data, { contentType: 'image/jpeg', upsert: true });
  if (upload.error) throw new Error(upload.error.message);
  const { error } = await supabase.from('expenses').update({ receipt_path: path }).eq('id', expenseId);
  if (error) throw new Error(error.message);
  return path;
}

/** Entfernt das Foto einer Ausgabe (Datei und Verweis). */
export async function detachReceipt(expenseId, path) {
  const supabase = requireSupabase();
  const { error } = await supabase.from('expenses').update({ receipt_path: null }).eq('id', expenseId);
  if (error) throw new Error(error.message);
  await supabase.storage.from(BUCKET).remove([path]);
}

/** Löscht nur die Datei, z. B. nachdem die Ausgabe gelöscht wurde. Fehler werden ignoriert. */
export async function removeReceiptFile(path) {
  if (!path) return;
  try {
    await requireSupabase().storage.from(BUCKET).remove([path]);
  } catch {
    // Die Ausgabe ist schon weg; eine übrig gebliebene Datei stört niemanden.
  }
}

/** Signierter Link (1 Stunde gültig) zum Anzeigen des Fotos. */
export async function receiptUrl(path) {
  const { data, error } = await requireSupabase().storage.from(BUCKET).createSignedUrl(path, URL_SECONDS);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
