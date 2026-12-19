// Tests: Gruppeneinstellungen, Mitglieder, Verlassen, Löschen
import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import * as groupService from '../services/groupService';
import * as receiptService from '../services/receiptService';
import { groups as mockGroups } from '../store/mockData';

async function openSettings(groupName) {
  await render(<App />);
  await fireEvent.press(await screen.findByText(groupName));
  await screen.findByText('Total spent');
  await fireEvent.press(screen.getByLabelText('Group settings'));
  await screen.findByText('MEMBERS');
}

// Ski Weekend Lech mit Emanuel als Admin
function skiWithMeAsAdmin() {
  const list = JSON.parse(JSON.stringify(mockGroups));
  list.find((g) => g.id === 'ski-weekend-lech').roles = { you: 'admin', anna: 'member' };
  groupService.__setGroups(list);
}

async function confirmAlert(alertSpy) {
  const buttons = alertSpy.mock.calls[alertSpy.mock.calls.length - 1][2];
  await act(async () => {
    buttons.find((b) => b.style === 'destructive').onPress();
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Requirement: Open group settings', () => {
  test('Scenario: Open settings', async () => {
    await openSettings('Mallorca Trip');
    expect(screen.getByText('Group settings')).toBeTruthy();
    expect(screen.getByText('4 people')).toBeTruthy();
    expect(screen.getByLabelText(/^You, Admin, /)).toBeTruthy();
    expect(screen.getByLabelText(/^Anna, /)).toBeTruthy();
    expect(screen.getByLabelText('Invite people')).toBeTruthy();
    expect(screen.getByLabelText('Leave group')).toBeTruthy();
    expect(screen.getByLabelText('Delete group')).toBeTruthy();
  });
});

describe('Requirement: Edit name, icon and currency', () => {
  test('Scenario: Rename the group', async () => {
    await openSettings('Mallorca Trip');
    await fireEvent.changeText(screen.getByLabelText('Group name'), 'Mallorca 2027');
    await fireEvent.press(screen.getByLabelText('Home icon'));
    await fireEvent.press(screen.getByText('Save changes'));

    expect(groupService.updateGroup).toHaveBeenCalledWith('mallorca-trip', {
      name: 'Mallorca 2027',
      icon: 'home',
      currency: 'EUR',
    });
    expect(await screen.findByText('Mallorca 2027', { exact: true })).toBeTruthy();
  });

  test('Empty name is rejected', async () => {
    await openSettings('Mallorca Trip');
    await fireEvent.changeText(screen.getByLabelText('Group name'), '   ');
    await fireEvent.press(screen.getByText('Save changes'));
    expect(screen.getByText('Please enter a group name.')).toBeTruthy();
    expect(groupService.updateGroup).not.toHaveBeenCalled();
  });

  test('Scenario: Currency locked', async () => {
    await openSettings('Mallorca Trip');
    expect(screen.getByText("Currency can't change once expenses exist")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Currency EUR · Euro (€)'));
    expect(screen.queryByLabelText('CHF · Swiss franc')).toBeNull();
  });

  test('Currency can change without expenses', async () => {
    skiWithMeAsAdmin();
    await openSettings('Ski Weekend Lech');
    await fireEvent.press(screen.getByLabelText('Currency EUR · Euro (€)'));
    await fireEvent.press(screen.getByLabelText('CHF · Swiss franc'));
    await fireEvent.press(screen.getByText('Save changes'));
    expect(groupService.updateGroup).toHaveBeenCalledWith('ski-weekend-lech', {
      name: 'Ski Weekend Lech',
      icon: 'mountain',
      currency: 'CHF',
    });
  });

  test('Scenario: Member without admin role', async () => {
    await openSettings('Ski Weekend Lech');
    expect(screen.getAllByText('Ski Weekend Lech').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByLabelText('Group name')).toBeNull();
    expect(screen.queryByText('ICON')).toBeNull();
    expect(screen.queryByText('Save changes')).toBeNull();
    expect(screen.queryByLabelText('Delete group')).toBeNull();
    expect(screen.queryByLabelText(/^Remove /)).toBeNull();
    expect(screen.getByText('Only the admin can change the name, icon and currency.')).toBeTruthy();
  });
});

describe('Requirement: Remove a member', () => {
  test('Scenario: Remove a settled member', async () => {
    skiWithMeAsAdmin();
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('Ski Weekend Lech');
    expect(screen.getByText('5 people')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Remove Max'));
    expect(alertSpy.mock.calls[0][0]).toBe('Remove Max?');
    await confirmAlert(alertSpy);

    expect(groupService.removeMember).toHaveBeenCalledWith('ski-weekend-lech', 'max');
    expect(await screen.findByText('4 people')).toBeTruthy();
    expect(screen.queryByLabelText('Remove Max')).toBeNull();
  });

  test('Scenario: Member with open balance', async () => {
    await openSettings('Mallorca Trip');
    expect(screen.queryByLabelText('Remove Max')).toBeNull();
    expect(screen.getAllByText('Settle up first').length).toBeGreaterThanOrEqual(3);
  });
});

describe('Requirement: Expenses with former members', () => {
  async function openDinner(formerId) {
    const list = JSON.parse(JSON.stringify(mockGroups));
    const mallorca = list.find((g) => g.id === 'mallorca-trip');
    mallorca.members = mallorca.members.filter((id) => id !== formerId);
    groupService.__setGroups(list);
    await render(<App />);
    await fireEvent.press(await screen.findByText('Mallorca Trip'));
    await fireEvent.press(await screen.findByLabelText('Dinner at Can Paco'));
    await screen.findByText('Paid by');
  }

  test('Scenario: Former member keeps the share', async () => {
    await openDinner('max');
    expect(screen.getByText('Max')).toBeTruthy();
    expect(screen.getAllByText('€24.00')).toHaveLength(4);
  });

  test('Scenario: Expense is locked', async () => {
    await openDinner('max');
    expect(screen.getByText(/^Max left the group\./)).toBeTruthy();
    expect(screen.queryByLabelText('Edit expense')).toBeNull();
    expect(screen.queryByLabelText('Delete expense')).toBeNull();
  });

  test('Former payer locks the expense too', async () => {
    await openDinner('anna');
    expect(screen.getByText(/^Anna left the group\./)).toBeTruthy();
    expect(screen.queryByLabelText('Edit expense')).toBeNull();
  });
});

describe('Requirement: Leave a group', () => {
  test('Scenario: Leave with zero balance', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('Ski Weekend Lech');
    await fireEvent.press(screen.getByLabelText('Leave group'));
    expect(alertSpy.mock.calls[0][0]).toBe('Leave Ski Weekend Lech?');
    await confirmAlert(alertSpy);

    expect(groupService.leaveGroup).toHaveBeenCalledWith('ski-weekend-lech');
    expect(receiptService.removeGroupReceipts).not.toHaveBeenCalled();
    expect(await screen.findByText('Your groups')).toBeTruthy();
    expect(screen.queryByText('Ski Weekend Lech')).toBeNull();
  });

  test('Last person leaves: receipt photos are deleted', async () => {
    const list = JSON.parse(JSON.stringify(mockGroups));
    list.find((g) => g.id === 'ski-weekend-lech').members = ['you'];
    groupService.__setGroups(list);
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('Ski Weekend Lech');
    await fireEvent.press(screen.getByLabelText('Leave group'));
    await confirmAlert(alertSpy);
    expect(receiptService.removeGroupReceipts).toHaveBeenCalledWith('ski-weekend-lech');
  });

  test('Scenario: Leave with open balance', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('WG Dornbirn');
    expect(screen.getByText('Settle up first')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Leave group'));
    expect(alertSpy).not.toHaveBeenCalled();
    expect(groupService.leaveGroup).not.toHaveBeenCalled();
  });
});

describe('Requirement: Delete a group', () => {
  test('Scenario: Delete a test group', async () => {
    skiWithMeAsAdmin();
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('Ski Weekend Lech');
    await fireEvent.press(screen.getByLabelText('Delete group'));
    expect(alertSpy.mock.calls[0][1]).toBe('All expenses and payments are deleted for everyone.');
    await confirmAlert(alertSpy);

    expect(groupService.deleteGroup).toHaveBeenCalledWith('ski-weekend-lech');
    // Fotos vor der Gruppe, danach fehlt die Berechtigung
    expect(receiptService.removeGroupReceipts).toHaveBeenCalledWith('ski-weekend-lech');
    expect(receiptService.removeGroupReceipts.mock.invocationCallOrder[0]).toBeLessThan(
      groupService.deleteGroup.mock.invocationCallOrder[0],
    );
    expect(await screen.findByText('Your groups')).toBeTruthy();
    expect(screen.queryByText('Ski Weekend Lech')).toBeNull();
  });

  test('Cancel keeps the group', async () => {
    skiWithMeAsAdmin();
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('Ski Weekend Lech');
    await fireEvent.press(screen.getByLabelText('Delete group'));
    const buttons = alertSpy.mock.calls[0][2];
    expect(buttons.find((b) => b.style === 'cancel').text).toBe('Cancel');
    expect(groupService.deleteGroup).not.toHaveBeenCalled();
  });
});

describe('Requirement: Only allowed changes are stored', () => {
  test('Server error is shown', async () => {
    skiWithMeAsAdmin();
    groupService.deleteGroup.mockRejectedValueOnce(new Error('Only admins can delete the group'));
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openSettings('Ski Weekend Lech');
    await fireEvent.press(screen.getByLabelText('Delete group'));
    await confirmAlert(alertSpy);

    const last = alertSpy.mock.calls[alertSpy.mock.calls.length - 1];
    expect(last[0]).toBe('Could not delete the group');
    expect(last[1]).toBe('Only admins can delete the group');
    expect(screen.getByText('Group settings')).toBeTruthy();
  });
});
