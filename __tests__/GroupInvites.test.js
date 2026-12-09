/**
 * GroupInvites.test.js
 * Szenarien der Capability group-invites (Change add-group-invites) ohne Emulator.
 * services/__mocks__/inviteService.js spielt Supabase: „Mallorca Trip“ hat den Code 7K4P2MXQ.
 * Teilen-Menü und Zwischenablage sind ersetzt, damit man prüfen kann, was übergeben wird.
 * Spec: openspec/changes/add-group-invites/specs/group-invites/spec.md
 */
import { Alert, Share } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';
import App from '../App';
import * as groupService from '../services/groupService';
import * as inviteService from '../services/inviteService';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(async () => true) }));

async function openInvitePeople() {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Mallorca Trip'));
  await screen.findByText('Total spent');
  await fireEvent.press(screen.getByLabelText('Invite people'));
  await screen.findByText('7K4P – 2MXQ');
}

async function openJoinGroup() {
  await render(<App />);
  await screen.findByText('Your groups');
  await fireEvent.press(screen.getByText('Join with code'));
  await screen.findByText('ENTER JOIN CODE');
}

async function typeCode(text) {
  await fireEvent.changeText(screen.getByLabelText('Join code'), text);
}

describe('Requirement: Every group has a join code', () => {
  test('Scenario: Open Invite people', async () => {
    await openInvitePeople();
    expect(screen.getByText('Invite people')).toBeTruthy();
    expect(screen.getAllByText('Mallorca Trip').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('QR code')).toBeTruthy();
    expect(screen.getByText('Valid for 7 days')).toBeTruthy();
    expect(inviteService.getInviteCode).toHaveBeenCalledWith('mallorca-trip');
  });
});

describe('Requirement: Share, copy and reset the code', () => {
  test('Scenario: Share code', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    await openInvitePeople();
    await fireEvent.press(screen.getByText('Share code'));
    expect(share).toHaveBeenCalledWith({
      message: 'Join "Mallorca Trip" on SettlUp with the code 7K4P-2MXQ',
    });
    share.mockRestore();
  });

  test('Scenario: Copy code', async () => {
    await openInvitePeople();
    await fireEvent.press(screen.getByLabelText('Copy code'));
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('7K4P-2MXQ');
    expect(await screen.findByText('Code copied')).toBeTruthy();
  });

  test('Scenario: Reset code', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((title, text, buttons) => {
      buttons.find((b) => b.text === 'Reset').onPress();
    });
    await openInvitePeople();
    await fireEvent.press(screen.getByLabelText('Reset code'));
    expect(await screen.findByText('9HTW – 3RKE')).toBeTruthy();
    expect(screen.queryByText('7K4P – 2MXQ')).toBeNull();
    expect(await inviteService.previewGroup('7K4P-2MXQ')).toBeNull();
    alert.mockRestore();
  });

  test('Scenario: Only the admin can reset', async () => {
    inviteService.__setAdmin(false);
    await openInvitePeople();
    expect(screen.getByText('Share code')).toBeTruthy();
    expect(screen.getByLabelText('Copy code')).toBeTruthy();
    expect(screen.queryByLabelText('Reset code')).toBeNull();
  });
});

describe('Requirement: Join a group with a code', () => {
  test('Scenario: Max joins Mallorca Trip', async () => {
    const { groups } = await groupService.fetchGroups({ id: 'you', name: 'Emanuel' });
    groupService.__setGroups(groups.filter((g) => g.id !== 'mallorca-trip'));
    await openJoinGroup();
    expect(screen.queryByText('Mallorca Trip')).toBeNull();

    await typeCode('7K4P2MXQ');
    expect(await screen.findByText('Mallorca Trip')).toBeTruthy();
    expect(screen.getByText('Invited by Emanuel · 4 members')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Join group'));
    expect(await screen.findByText('Total spent')).toBeTruthy();
    expect(screen.getByText('€1,248.60')).toBeTruthy();
    expect(inviteService.joinGroup).toHaveBeenCalledWith('7K4P2MXQ');
    expect(groupService.__current().some((g) => g.id === 'mallorca-trip')).toBe(true);
  });

  test('Scenario: Code with dash and small letters', async () => {
    await openJoinGroup();
    await typeCode('7k4p-2mxq');
    expect(screen.getByLabelText('Join code').props.value).toBe('7K4P2MXQ');
    expect(await screen.findByText('YOU ARE JOINING')).toBeTruthy();
    expect(screen.getByText('Mallorca Trip')).toBeTruthy();
  });

  test('Scenario: Wrong or expired code', async () => {
    await openJoinGroup();
    await typeCode('AAAA-BBBB');
    expect(await screen.findByText('This code is not valid or has expired.')).toBeTruthy();
    expect(screen.getByLabelText('Join group').props.accessibilityState.disabled).toBe(true);
    expect(inviteService.joinGroup).not.toHaveBeenCalled();
  });

  test('Scenario: Already a member', async () => {
    await openJoinGroup();
    await typeCode('7K4P-2MXQ');
    expect(await screen.findByText(/already a member/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Join group'));
    expect(await screen.findByText('Total spent')).toBeTruthy();
    expect(groupService.__current().filter((g) => g.id === 'mallorca-trip')).toHaveLength(1);
  });

  test('Scenario: No connection while joining', async () => {
    await openJoinGroup();
    await typeCode('7K4P-2MXQ');
    await screen.findByText('YOU ARE JOINING');
    inviteService.__failNext('No connection to the server. Check your internet.');
    await fireEvent.press(screen.getByLabelText('Join group'));
    expect(
      await screen.findByText('No connection to the server. Check your internet.'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Join code').props.value).toBe('7K4P2MXQ');
    expect(screen.getByText('ENTER JOIN CODE')).toBeTruthy();
  });
});

describe('Requirement: New group points to inviting', () => {
  test('Scenario: Tap Invite people on New group', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<App />);
    await screen.findByText('Mallorca Trip');
    await fireEvent.press(screen.getByLabelText('New group'));
    await screen.findByText('Name, icon and invite');
    await fireEvent.press(screen.getByLabelText('Invite people'));
    expect(alert).toHaveBeenCalledWith(
      'Invite people',
      'Create the group first, then tap ⋯ in the group to invite people.',
    );
    alert.mockRestore();
  });
});

afterEach(async () => {
  await act(async () => {});
});
