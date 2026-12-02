/**
 * authService.js
 * Anmelden, Registrieren und Abmelden über Supabase Auth (Change add-auth).
 * Screens rufen nur diese Funktionen auf, nie Supabase direkt. In Tests ersetzt
 * services/__mocks__/authService.js diese Datei.
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */
import { requireSupabase } from './supabase';
import { authErrorMessage } from '../logic/authForm';

function fail(error) {
  const wrapped = new Error(authErrorMessage(error));
  wrapped.code = error?.code;
  throw wrapped;
}

async function toUser(authUser) {
  const supabase = requireSupabase();
  const { data } = await supabase.from('profiles').select('name').eq('id', authUser.id).maybeSingle();
  return {
    id: authUser.id,
    email: authUser.email,
    name: data?.name ?? authUser.user_metadata?.name ?? authUser.email.split('@')[0],
  };
}

/** Gespeicherte Session beim App-Start, oder null. */
export async function getCurrentUser() {
  const supabase = requireSupabase();
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  return toUser(data.session.user);
}

/**
 * @returns {{ user: object|null, needsConfirmation: boolean }}
 * needsConfirmation: Supabase verlangt eine Bestätigung per E-Mail, es gibt noch keine Session.
 */
export async function signUp({ name, email, password }) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { name: name.trim() } },
  });
  if (error) fail(error);
  if (!data.session) return { user: null, needsConfirmation: true };
  return { user: await toUser(data.session.user), needsConfirmation: false };
}

export async function signIn({ email, password }) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) fail(error);
  return toUser(data.user);
}

export async function signOut() {
  const supabase = requireSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) fail(error);
}

/** Meldet, wenn die Session von außen endet (z. B. abgelaufen). Gibt eine Abmelde-Funktion zurück. */
export function onSignedOut(callback) {
  const supabase = requireSupabase();
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') setTimeout(callback, 0);
  });
  return () => data.subscription.unsubscribe();
}
