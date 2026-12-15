/**
 * Mock von services/authService.js für Jest (Change add-auth).
 * Standard: Emanuel ist angemeldet, wie in Figma 02. Tests ändern das mit __setUser(null).
 */
const EMANUEL = {
  id: 'you',
  name: 'Emanuel',
  email: 'emanuel@example.com',
  defaultCurrency: 'EUR',
  memberSince: '2026-11-29T10:00:00.000Z',
};

let nextError = null;

/** Nächster Aufruf von updateProfile scheitert mit dieser Meldung. */
export function __failNext(message) {
  nextError = message;
}

let user = EMANUEL;
const accounts = { 'emanuel@example.com': { password: 'secret12', user: EMANUEL } };

export function __setUser(next) {
  user = next;
}

export function __reset() {
  user = EMANUEL;
  nextError = null;
  updateProfile.mockClear();
  for (const key of Object.keys(accounts)) {
    if (key !== 'emanuel@example.com') delete accounts[key];
  }
}

export const getCurrentUser = jest.fn(async () => user);

export const signUp = jest.fn(async ({ name, email, password }) => {
  if (accounts[email] && email !== 'emanuel@example.com') {
    throw new Error('This email already has an account. Sign in instead.');
  }
  const created = { id: email === EMANUEL.email ? EMANUEL.id : `user-${email}`, name, email };
  accounts[email] = { password, user: created };
  user = created;
  return { user: created, needsConfirmation: false };
});

export const signIn = jest.fn(async ({ email, password }) => {
  const account = accounts[email.trim()];
  if (!account || account.password !== password) throw new Error('Email or password is wrong');
  user = account.user;
  return account.user;
});

export const signOut = jest.fn(async () => {
  user = null;
});

export const updateProfile = jest.fn(async (changes) => {
  if (nextError) {
    const message = nextError;
    nextError = null;
    throw new Error(message);
  }
  user = {
    ...user,
    ...(changes.name !== undefined ? { name: changes.name.trim() } : {}),
    ...(changes.defaultCurrency !== undefined ? { defaultCurrency: changes.defaultCurrency } : {}),
  };
  return user;
});

export const onSignedOut = jest.fn(() => () => {});
