// Tests: Gruppenkarte mit vielen Mitgliedern
import { render, screen } from '@testing-library/react-native';
import GroupCard from '../components/GroupCard';

const names = ['Emanuel', 'Anna', 'Lisa', 'Max', 'Sara', 'Tom'];
const people = Object.fromEntries(names.map((n) => [n.toLowerCase(), { name: n, color: '#4F46E5' }]));
const group = {
  id: 'wg',
  name: 'WG Dornbirn',
  icon: 'home',
  currency: 'EUR',
  members: names.map((n) => n.toLowerCase()),
};

test('6 people: four avatars, count and balance do not overlap', async () => {
  await render(<GroupCard group={group} balanceCents={-2450} people={people} onPress={() => {}} />);
  expect(screen.getByText('E')).toBeTruthy();
  expect(screen.getByText('M')).toBeTruthy();
  expect(screen.queryByText('S')).toBeNull();
  expect(screen.queryByText('T')).toBeNull();
  expect(screen.getByText('6 people').props.numberOfLines).toBe(1);
  expect(screen.getByText('−€24.50')).toBeTruthy();
  expect(screen.getByText('you owe')).toBeTruthy();
});
