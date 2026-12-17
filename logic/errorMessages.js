// Fehlermeldungen: keine Verbindung, Supabase-Fehler

export const NO_CONNECTION = 'No connection to the server. Check your internet.';

// Netzwerkfehler?
export function isNetworkError(error) {
  const message = String(error?.message ?? '').toLowerCase();
  return message.includes('fetch') || message.includes('network');
}

// Supabase-Fehler → Error mit kurzem Satz
export function serviceError(error, what) {
  if (isNetworkError(error)) return new Error(NO_CONNECTION);
  return new Error(`Could not ${what}. ${String(error?.message ?? '')}`.trim());
}
