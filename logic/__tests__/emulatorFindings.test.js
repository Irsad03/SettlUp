/**
 * Tests zu fix-emulator-findings: gleiche Namen, unterscheidbare Farben, Tage bei „All square!“.
 * Spec: openspec/specs/groups/spec.md, openspec/specs/group-balances/spec.md
 */
import { OWN_COLOR, PALETTE, assignColors } from '../memberColors';
import { groupsFromRows, numberSameNames } from '../groupRows';
import { allSquareSummary } from '../balanceView';

const ME = { id: 'me', name: 'Emanuel' };

function member(id, name, joined) {
  return { user_id: id, role: 'member', status: 'active', joined_at: joined, profiles: { id, name } };
}

describe('Requirement: Tell people with the same name apart', () => {
  test('Scenario: Two people called Emanuel', () => {
    const rows = [
      {
        id: 'mallorca',
        name: 'Mallorca Trip',
        group_members: [
          member('demo-emanuel', 'Emanuel', '2026-06-01'),
          member('me', 'Emanuel', '2026-06-02'),
          member('anna', 'Anna', '2026-06-03'),
        ],
      },
    ];
    const { people } = groupsFromRows(rows, ME);
    expect(people.me.name).toBe('Emanuel');
    expect(people['demo-emanuel'].name).toBe('Emanuel 2');
    expect(people.anna.name).toBe('Anna');
  });

  test('Scenario: Different names stay unchanged', () => {
    const names = { me: 'Emanuel', anna: 'Anna', lisa: 'Lisa', max: 'Max' };
    numberSameNames(names, ['me', 'anna', 'lisa', 'max'], 'me');
    expect(names).toEqual({ me: 'Emanuel', anna: 'Anna', lisa: 'Lisa', max: 'Max' });
  });

  test('a third person with the same name gets 3, case does not matter', () => {
    const names = { me: 'Emanuel', a: 'emanuel', b: 'Emanuel' };
    numberSameNames(names, ['me', 'a', 'b'], 'me');
    expect(names).toEqual({ me: 'Emanuel', a: 'emanuel 2', b: 'Emanuel 3' });
  });
});

describe('Member colors differ from the own color', () => {
  test('no palette color is the near-identical #5B5BD6', () => {
    expect(PALETTE).not.toContain('#5B5BD6');
    expect(PALETTE).not.toContain(OWN_COLOR);
  });

  test('the fifth person no longer gets a purple close to OWN_COLOR', () => {
    const colors = assignColors(['me', 'a', 'b', 'c', 'd', 'e'], 'me');
    expect(colors.e).toBe('#0F766E');
  });
});

describe('All square counts both days like the Stats tab', () => {
  test('first expense 9 Dec, settled 15 Dec: 7 days', () => {
    const group = { expenses: [{ spentAt: '2026-12-09' }], settlements: [] };
    expect(allSquareSummary(group, new Date(2026, 11, 15)).days).toBe(7);
  });

  test('settled on the day of the first expense: 1 day', () => {
    const group = { expenses: [{ spentAt: '2026-12-15' }], settlements: [] };
    expect(allSquareSummary(group, new Date(2026, 11, 15)).days).toBe(1);
  });
});
