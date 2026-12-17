// Tests: Regeln der Gruppeneinstellungen
import {
  SETTLE_FIRST,
  canChangeCurrency,
  isAdmin,
  leaving,
  memberRemoval,
  validateGroupName,
} from '../groupSettings';

const expense = (paidBy, shares) => ({
  paidBy,
  amountCents: Object.values(shares).reduce((a, b) => a + b, 0),
  shares,
});

const group = (overrides = {}) => ({
  members: ['me', 'lisa', 'max'],
  roles: { me: 'admin', lisa: 'member', max: 'member' },
  expenses: [],
  settlements: [],
  ...overrides,
});

describe('isAdmin', () => {
  it('reads the role', () => {
    expect(isAdmin(group(), 'me')).toBe(true);
    expect(isAdmin(group(), 'lisa')).toBe(false);
  });
});

describe('canChangeCurrency', () => {
  it('is only possible without expenses', () => {
    expect(canChangeCurrency(group())).toBe(true);
    expect(canChangeCurrency(group({ expenses: [expense('me', { me: 500, max: 500 })] }))).toBe(false);
  });
});

describe('memberRemoval', () => {
  it('lets the admin remove a settled member', () => {
    expect(memberRemoval(group(), 'me', 'lisa')).toEqual({ allowed: true, reason: null });
  });

  it('asks to settle up when the member owes money', () => {
    const g = group({ expenses: [expense('me', { me: 1200, max: 1200 })] });
    expect(memberRemoval(g, 'me', 'max')).toEqual({ allowed: false, reason: SETTLE_FIRST });
  });

  it('counts payments that settled the debt', () => {
    const g = group({
      expenses: [expense('me', { me: 1200, max: 1200 })],
      settlements: [{ from: 'max', to: 'me', amountCents: 1200 }],
    });
    expect(memberRemoval(g, 'me', 'max').allowed).toBe(true);
  });

  it('is not possible for members without admin role or for oneself', () => {
    expect(memberRemoval(group(), 'lisa', 'max').allowed).toBe(false);
    expect(memberRemoval(group(), 'me', 'me').allowed).toBe(false);
  });
});

describe('leaving', () => {
  it('needs a zero balance', () => {
    const g = group({ expenses: [expense('lisa', { lisa: 1000, me: 1000 })] });
    expect(leaving(g, 'max')).toEqual({ allowed: true, reason: null });
    expect(leaving(g, 'lisa')).toEqual({ allowed: false, reason: SETTLE_FIRST });
    expect(leaving(g, 'me')).toEqual({ allowed: false, reason: SETTLE_FIRST });
  });
});

describe('validateGroupName', () => {
  it('rejects empty and long names', () => {
    expect(validateGroupName('  ')).toBe('Please enter a group name.');
    expect(validateGroupName('x'.repeat(41))).toBe('Use at most 40 characters.');
    expect(validateGroupName('Mallorca 2027')).toBeNull();
  });
});
