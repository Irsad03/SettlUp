/**
 * authAndGroups.test.js
 * Logik der Changes add-auth und add-groups: Formularprüfung, Fehlermeldungen,
 * Avatar-Farben und das Umwandeln der Supabase-Zeilen.
 */
import { authErrorMessage, canSignIn, isValidEmail, signUpProblems } from '../authForm';
import { OWN_COLOR, PALETTE, assignColors } from '../memberColors';
import { groupFromRow, groupsFromRows } from '../groupRows';

describe('authForm', () => {
  test('valid sign up from the spec', () => {
    expect(
      signUpProblems({ name: 'Emanuel', email: 'emanuel@example.com', password: 'secret12' }),
    ).toEqual({});
  });

  test('password too short, missing name, bad email', () => {
    expect(signUpProblems({ name: ' ', email: 'emanuel', password: '123' })).toEqual({
      name: 'Enter your name',
      email: 'Enter a valid email',
      password: 'At least 6 characters',
    });
  });

  test('email and sign in check', () => {
    expect(isValidEmail(' anna@example.com ')).toBe(true);
    expect(isValidEmail('anna@example')).toBe(false);
    expect(canSignIn({ email: 'anna@example.com', password: '' })).toBe(false);
    expect(canSignIn({ email: 'anna@example.com', password: 'x' })).toBe(true);
  });

  test('Supabase errors become short sentences', () => {
    expect(authErrorMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' })).toBe(
      'Email or password is wrong',
    );
    expect(authErrorMessage({ code: 'email_not_confirmed' })).toMatch(/confirm your email/);
    expect(authErrorMessage({ code: 'user_already_exists' })).toMatch(/already has an account/);
    expect(authErrorMessage({ message: 'Network request failed' })).toMatch(/No connection/);
    expect(authErrorMessage({ message: 'weird' })).toBe('Something went wrong. Please try again.');
  });
});

describe('memberColors', () => {
  test('own color first, others from the palette in order', () => {
    expect(assignColors(['anna', 'me', 'lisa', 'anna'], 'me')).toEqual({
      anna: PALETTE[0],
      me: OWN_COLOR,
      lisa: PALETTE[1],
    });
  });
});

describe('groupRows', () => {
  const me = { id: 'u-emanuel', name: 'Emanuel' };
  const rows = [
    {
      id: 'g1',
      name: 'Mallorca Trip',
      icon: 'sun',
      currency: 'EUR',
      created_by: 'u-emanuel',
      group_members: [
        { user_id: 'u-anna', role: 'member', status: 'active', joined_at: '2026-06-02', profiles: { name: 'Anna' } },
        { user_id: 'u-emanuel', role: 'admin', status: 'active', joined_at: '2026-06-01', profiles: { name: 'Emanuel' } },
        { user_id: 'u-max', role: 'member', status: 'pending', joined_at: '2026-06-03', profiles: { name: 'Max' } },
      ],
    },
  ];

  test('members sorted by join date, pending members left out', () => {
    const group = groupFromRow(rows[0]);
    expect(group.members).toEqual(['u-emanuel', 'u-anna']);
    expect(group.roles).toEqual({ 'u-emanuel': 'admin', 'u-anna': 'member' });
    expect(group.iconColor).toBe('#C2410C');
    expect(group.expenses).toEqual([]);
  });

  test('people table with names and colors', () => {
    const { people, groups } = groupsFromRows(rows, me);
    expect(groups).toHaveLength(1);
    expect(people['u-emanuel']).toEqual({ name: 'Emanuel', color: OWN_COLOR });
    expect(people['u-anna']).toEqual({ name: 'Anna', color: PALETTE[0] });
  });

  test('no groups yet', () => {
    expect(groupsFromRows([], me)).toEqual({
      groups: [],
      people: { 'u-emanuel': { name: 'Emanuel', color: OWN_COLOR } },
    });
  });
});
