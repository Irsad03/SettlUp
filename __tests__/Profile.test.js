/**
 * Profile.test.js
 * Szenarien der Capability profile (Change add-profile) ohne Emulator.
 * Mock-User: Emanuel, registriert 2026, Standardwährung EUR. Mock-Gruppen: Mallorca Trip,
 * WG Dornbirn, Ski Weekend Lech mit zusammen 5 anderen Personen.
 * Spec: openspec/specs/profile/spec.md
 */
import { Alert, Share } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import App from '../App';
import { CSV_HEADER } from '../logic/profile';
import * as authService from '../services/authService';
import * as groupService from '../services/groupService';

async function openProfile() {
  await render(<App />);
  await screen.findByText('Your groups');
  await fireEvent.press(screen.getByText('Profile'));
  await screen.findByText('ACCOUNT');
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Requirement: Profile overview', () => {
  test('Scenario: Profile of Emanuel', async () => {
    await openProfile();
    expect(screen.getAllByText('Emanuel').length).toBeGreaterThan(0);
    expect(screen.getByText('emanuel@example.com')).toBeTruthy();
    expect(screen.getByText('3 groups')).toBeTruthy();
    expect(screen.getByText('5 friends')).toBeTruthy();
    expect(screen.getByText('Member since 2026')).toBeTruthy();
    expect(screen.getByLabelText('Log out')).toBeTruthy();
  });

  test('New account without groups', async () => {
    groupService.__setGroups([]);
    await render(<App />);
    await fireEvent.press(await screen.findByText('Profile'));
    expect(await screen.findByText('0 groups')).toBeTruthy();
    expect(screen.getByText('0 friends')).toBeTruthy();
  });
});

describe('Requirement: Change name', () => {
  test('Scenario: Rename', async () => {
    await openProfile();
    await fireEvent.press(screen.getByLabelText('Name Emanuel'));
    await fireEvent.changeText(screen.getByLabelText('Your name'), '  Emanuel P. ');
    await fireEvent.press(screen.getByLabelText('Save'));

    expect(await screen.findByLabelText('Name Emanuel P.')).toBeTruthy();
    expect(authService.updateProfile).toHaveBeenCalledWith({ name: '  Emanuel P. ' });
    expect(screen.queryByLabelText('Your name')).toBeNull();
  });

  test('Scenario: Empty name', async () => {
    await openProfile();
    await fireEvent.press(screen.getByLabelText('Name Emanuel'));
    await fireEvent.changeText(screen.getByLabelText('Your name'), '   ');
    await fireEvent.press(screen.getByLabelText('Save'));

    expect(screen.getByText('Please enter your name.')).toBeTruthy();
    expect(authService.updateProfile).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Cancel'));
    expect(screen.getByLabelText('Name Emanuel')).toBeTruthy();
  });

  test('Server error keeps the input open', async () => {
    authService.__failNext('No connection to the server. Check your internet.');
    await openProfile();
    await fireEvent.press(screen.getByLabelText('Name Emanuel'));
    await fireEvent.changeText(screen.getByLabelText('Your name'), 'Emanuel P.');
    await fireEvent.press(screen.getByLabelText('Save'));

    expect(
      await screen.findByText('No connection to the server. Check your internet.'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Your name')).toBeTruthy();
  });
});

describe('Requirement: Default currency', () => {
  test('Scenario: CHF as default', async () => {
    await openProfile();
    await fireEvent.press(screen.getByLabelText('Default currency EUR · Euro (€)'));
    await fireEvent.press(screen.getByLabelText('CHF · Swiss franc'));

    expect(await screen.findByLabelText('Default currency CHF · Swiss franc')).toBeTruthy();
    expect(authService.updateProfile).toHaveBeenCalledWith({ defaultCurrency: 'CHF' });

    await fireEvent.press(screen.getByText('Groups'));
    await fireEvent.press(await screen.findByLabelText('New group'));
    expect(await screen.findByText('CHF · Swiss franc')).toBeTruthy();
  });
});

describe('Requirement: Export expenses', () => {
  test('Scenario: Export', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    await openProfile();
    await fireEvent.press(screen.getByLabelText('Export expenses as CSV'));

    await waitFor(() => expect(share).toHaveBeenCalled());
    const { title, message } = share.mock.calls[0][0];
    expect(title).toBe('SettlUp expenses');
    const lines = message.split('\n');
    expect(lines[0]).toBe(CSV_HEADER);
    expect(lines[1]).toBe('2026-11-20,WG Dornbirn,Cleaning supplies,Household,Jonas,37.50,EUR,12.50');
    expect(lines).toHaveLength(1 + 7);
  });

  test('Nothing to export', async () => {
    groupService.__setGroups([]);
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const share = jest.spyOn(Share, 'share');
    await render(<App />);
    await fireEvent.press(await screen.findByText('Profile'));
    await fireEvent.press(await screen.findByLabelText('Export expenses as CSV'));
    expect(alert).toHaveBeenCalledWith('No expenses to export', expect.any(String));
    expect(share).not.toHaveBeenCalled();
  });
});

describe('Requirement: About', () => {
  test('Scenario: Version', async () => {
    await openProfile();
    expect(screen.getByLabelText('About SettlUp Version 1.0.0')).toBeTruthy();
    expect(screen.getByLabelText('Language English')).toBeTruthy();
  });
});
