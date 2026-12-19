// Supabase Storage: Belegfotos hochladen, anzeigen, löschen
import { requireSupabase } from './supabase';

const BUCKET = 'receipts';
const URL_SECONDS = 60 * 60;

export function receiptPath(groupId, expenseId) {
  return `${groupId}/${expenseId}.jpg`;
}

// Foto hochladen, gibt den Pfad zurück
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

// Foto entfernen (Datei und Verweis)
export async function detachReceipt(expenseId, path) {
  const supabase = requireSupabase();
  const { error } = await supabase.from('expenses').update({ receipt_path: null }).eq('id', expenseId);
  if (error) throw new Error(error.message);
  await supabase.storage.from(BUCKET).remove([path]);
}

// nur die Datei löschen, Fehler ignorieren
export async function removeReceiptFile(path) {
  if (!path) return;
  try {
    await requireSupabase().storage.from(BUCKET).remove([path]);
  } catch {
    // Ausgabe schon weg, Datei egal
  }
}

// alle Fotos einer Gruppe löschen, Fehler ignorieren
// vor dem Löschen der Gruppe aufrufen: danach erlaubt die Policy es nicht mehr
export async function removeGroupReceipts(groupId) {
  try {
    const bucket = requireSupabase().storage.from(BUCKET);
    const { data } = await bucket.list(groupId, { limit: 1000 });
    if (data?.length > 0) await bucket.remove(data.map((file) => `${groupId}/${file.name}`));
  } catch {
    // Gruppe trotzdem löschen
  }
}

// signierter Link (1 Stunde)
export async function receiptUrl(path) {
  const { data, error } = await requireSupabase().storage.from(BUCKET).createSignedUrl(path, URL_SECONDS);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
