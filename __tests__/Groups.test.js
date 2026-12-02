/**
 * Groups.test.js
 * Szenarien der Capability groups (Change add-groups) ohne Emulator.
 * Supabase ist durch services/__mocks__/groupService.js ersetzt (Gruppen aus Figma 02).
 */
import { Alert } from 'react-native';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import App from '../App';
import * as groupService from '../services/groupService';

describe('Requirement: Own groups', () => {
  test('Scenario: Groups from Figma 02', async () => {
    await render(<App />);
    expect(await screen.findByText('Mallorca Trip')).toBeTruthy();
    expect(screen.getByText('WG Dornbirn')).toBeTruthy();
    expect(screen.getByText('Ski Weekend Lech')).toBeTruthy();
    expect(screen.getByText('4 people')).toBeTruthy();
    expect(screen.getByText('3 people')).toBeTruthy();
    expect(screen.getByText('5 people')).toBeTruthy();
    expect(groupService.fetchGroups).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'you', name: 'Emanuel' }),
    );
  });

  test('Scenario: No groups yet', async () => {
    groupService.__setGroups([]);
    await render(<App />);
    expect(await screen.findByText('No groups yet')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Create group'));
    expect(await screen.findByText('New group')).toBeTruthy();
  });
});

async function openNewGroup() {
  await render(<App />);
  await screen.findByText('Mallorca Trip');
  await fireEvent.press(screen.getByLabelText('New group'));
  await screen.findByText('Name, icon and invite');
}

describe('Requirement: Create a group', () => {
  test('Scenario: Create Mallorca Trip (Figma 03)', async () => {
    groupService.__setGroups([]);
    await render(<App />);
    await fireEvent.press(await screen.findByLabelText('New group'));
    await fireEvent.changeText(await screen.findByLabelText('Group name'), 'Mallorca Trip');
    expect(screen.getByText('EUR · Euro (€)')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Create group'));

    expect(await screen.findByText('Total spent')).toBeTruthy();
    expect(screen.getAllByText('€0.00').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mallorca Trip').length).toBeGreaterThan(0);
    expect(groupService.createGroup).toHaveBeenCalledWith(
      { name: 'Mallorca Trip', icon: 'sun', currency: 'EUR' },
      expect.objectContaining({ id: 'you' }),
    );

    await fireEvent.press(screen.getByLabelText('Back'));
    const card = within(await screen.findByLabelText(/^Mallorca Trip,/));
    expect(card.getByText('1 person')).toBeTruthy();
    expect(card.getByText('€0.00')).toBeTruthy();
  });

  test('Scenario: Name is missing', async () => {
    await openNewGroup();
    expect(screen.getByLabelText('Create group').props.accessibilityState.disabled).toBe(true);
    await fireEvent.changeText(screen.getByLabelText('Group name'), '   ');
    expect(screen.getByLabelText('Create group').props.accessibilityState.disabled).toBe(true);
  });

  test('Scenario: Members while creating', async () => {
    await openNewGroup();
    expect(screen.getByText('You')).toBeTruthy();
    expect(screen.getByText('Admin')).toBeTruthy();
    expect(screen.getByText('1 person')).toBeTruthy();
  });
});

describe('Requirement: Change currency and icon', () => {
  test('Scenario: Pick the home icon and CHF', async () => {
    await openNewGroup();
    await fireEvent.changeText(screen.getByLabelText('Group name'), 'WG Bregenz');
    await fireEvent.press(screen.getByLabelText('Home icon'));
    expect(screen.getByLabelText('Icon home')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Default currency EUR · Euro (€)'));
    await fireEvent.press(screen.getByLabelText('CHF · Swiss franc'));
    expect(screen.getByText('CHF · Swiss franc')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Create group'));

    expect(await screen.findByText('Total spent')).toBeTruthy();
    expect(groupService.createGroup).toHaveBeenCalledWith(
      { name: 'WG Bregenz', icon: 'home', currency: 'CHF' },
      expect.anything(),
    );
    expect(screen.getAllByText('CHF 0.00').length).toBeGreaterThan(0);
  });
});

describe('Requirement: Invites come later', () => {
  test('Scenario: Tap Invite people', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await openNewGroup();
    await fireEvent.press(screen.getByLabelText('Invite people'));
    expect(alert).toHaveBeenCalledWith('Invite people', expect.stringMatching(/next update/));
    alert.mockRestore();
  });
});
