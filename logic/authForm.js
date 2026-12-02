/**
 * authForm.js
 * Prüfungen für Sign up / Sign in und verständliche Fehlermeldungen (Change add-auth).
 * Reine Funktionen ohne Supabase, damit sie mit Jest testbar sind.
 * Spec: openspec/changes/add-auth/specs/auth/spec.md
 */

export const MIN_PASSWORD = 6;
export const MAX_NAME = 40;

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Hinweise unter den Feldern von Sign up; leeres Objekt heißt: alles in Ordnung. */
export function signUpProblems({ name, email, password }) {
  const problems = {};
  if (name.trim().length === 0) problems.name = 'Enter your name';
  if (name.trim().length > MAX_NAME) problems.name = `At most ${MAX_NAME} characters`;
  if (!isValidEmail(email)) problems.email = 'Enter a valid email';
  if (password.length < MIN_PASSWORD) problems.password = `At least ${MIN_PASSWORD} characters`;
  return problems;
}

export function canSignIn({ email, password }) {
  return isValidEmail(email) && password.length > 0;
}

/** Übersetzt Fehler von Supabase Auth in einen kurzen Satz für die Oberfläche. */
export function authErrorMessage(error) {
  const code = error?.code ?? '';
  const message = String(error?.message ?? '').toLowerCase();
  if (code === 'invalid_credentials' || message.includes('invalid login')) {
    return 'Email or password is wrong';
  }
  if (code === 'email_not_confirmed' || message.includes('not confirmed')) {
    return 'Please confirm your email first. Check your inbox.';
  }
  if (code === 'user_already_exists' || message.includes('already registered')) {
    return 'This email already has an account. Sign in instead.';
  }
  if (code === 'weak_password') return `Choose a stronger password (at least ${MIN_PASSWORD} characters)`;
  if (code.startsWith('over_') || message.includes('rate limit')) {
    return 'Too many tries. Please wait a minute.';
  }
  if (message.includes('network') || message.includes('fetch')) {
    return 'No connection to the server. Check your internet.';
  }
  return 'Something went wrong. Please try again.';
}
