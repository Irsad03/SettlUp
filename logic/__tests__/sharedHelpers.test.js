// Tests: gemeinsame Helfer (Fehler, Namen, Abschnitte, Ringstück)
import { NO_CONNECTION, isNetworkError, serviceError } from '../errorMessages';
import { MAX_NAME, nameProblem } from '../names';
import { sectionsByGroup } from '../groupSections';
import { ringSlicePath } from '../pieSplit';

describe('errorMessages', () => {
  test('network errors become one clear sentence', () => {
    expect(isNetworkError({ message: 'TypeError: Network request failed' })).toBe(true);
    expect(isNetworkError({ message: 'Failed to fetch' })).toBe(true);
    expect(serviceError({ message: 'Failed to fetch' }, 'load the expenses').message).toBe(NO_CONNECTION);
  });

  test('other errors say what failed', () => {
    expect(serviceError({ message: 'permission denied' }, 'save the group').message).toBe(
      'Could not save the group. permission denied',
    );
    expect(serviceError(null, 'save the group').message).toBe('Could not save the group.');
  });
});

describe('names', () => {
  test('empty, too long, ok', () => {
    expect(nameProblem('  ', 'Please enter a name.')).toBe('Please enter a name.');
    expect(nameProblem('x'.repeat(MAX_NAME + 1), 'x')).toBe('Use at most 40 characters.');
    expect(nameProblem('x'.repeat(MAX_NAME), 'x')).toBeNull();
  });
});

describe('sectionsByGroup', () => {
  const groups = [
    { id: 'a', name: 'A', icon: 'sun' },
    { id: 'b', name: 'B', icon: 'home' },
    { id: 'c', name: 'C', icon: 'car' },
  ];
  const entries = [{ groupId: 'b', n: 2 }, { groupId: 'a', n: 1 }, { groupId: 'b', n: 3 }];

  test('group order, empty groups left out, closed by default', () => {
    expect(sectionsByGroup(entries, groups).map((s) => [s.title, s.count, s.data.length])).toEqual([
      ['A', 1, 0],
      ['B', 2, 0],
    ]);
  });

  test('open groups show their entries, sorted', () => {
    const [, b] = sectionsByGroup(entries, groups, { b: true }, (list) => [...list].reverse());
    expect(b.data.map((e) => e.n)).toEqual([3, 2]);
  });
});

test('ringSlicePath: a full circle is drawn just short of 100 %', () => {
  const path = ringSlicePath(0, 100, 50, 50, 30);
  expect(path.startsWith('M 50 0')).toBe(true);
  expect(path).toContain('A 50 50 0 1 1');
  expect(path.endsWith('Z')).toBe(true);
});
