// Tests: Tab Activity, Filter, Ansicht nach Gruppe
import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import * as groupService from '../services/groupService';
import * as expenseService from '../services/expenseService';
import * as settlementService from '../services/settlementService';
import { groups as mockGroups } from '../store/mockData';

async function openActivity() {
  await render(<App />);
  await screen.findByText('Your groups');
  await fireEvent.press(screen.getByText('Activity'));
  await screen.findByText('Everything that happened in your groups');
}

const labels = () =>
  screen.getAllByLabelText(/ · \d\d:\d\d/).map((n) => n.props.accessibilityLabel);

const paymentToMe = () =>
  settlementService.__setSettlements('mallorca-trip', [
    {
      id: 'p1',
      from: 'lisa',
      to: 'you',
      amountCents: 6420,
      createdBy: 'lisa',
      createdAt: new Date().toISOString(),
    },
  ]);

describe('Requirement: Activity feed', () => {
  test('Scenario: New expense from another member', async () => {
    await openActivity();
    expect(
      screen.getByLabelText('Anna added Dinner at Can Paco, Mallorca Trip · 12:00, −€24.00, you owe'),
    ).toBeTruthy();
    expect(screen.getAllByText('14 JUN')).toHaveLength(1);
  });

  test('Scenario: Own expense', async () => {
    await openActivity();
    expect(
      screen.getByLabelText('You added Groceries Mercadona, Mallorca Trip · 12:00, +€43.80, you lent'),
    ).toBeTruthy();
  });

  test('Scenario: Payment to me', async () => {
    paymentToMe();
    await openActivity();
    expect(screen.getByText('TODAY')).toBeTruthy();
    expect(screen.getByText('Lisa paid you €64.20')).toBeTruthy();
    expect(labels()[0]).toMatch(
      /^Lisa paid you €64.20, Mallorca Trip · \d\d:\d\d, \+€64.20, received$/,
    );
  });

  test('Scenario: Member joined', async () => {
    await openActivity();
    expect(screen.getByText('Sara joined WG Dornbirn')).toBeTruthy();
    expect(screen.getByText('You joined WG Dornbirn')).toBeTruthy();
    expect(screen.getByText('Jonas created WG Dornbirn')).toBeTruthy();
  });

  test('newest first: WG Dornbirn (Nov) before Mallorca Trip (Jun)', async () => {
    await openActivity();
    expect(labels()[0].startsWith('Jonas added Cleaning supplies')).toBe(true);
  });
});

describe('Requirement: Activity filters', () => {
  test('Scenario: Only payments', async () => {
    paymentToMe();
    await openActivity();
    await fireEvent.press(screen.getByRole('button', { name: 'Payments' }));
    expect(screen.getByRole('button', { name: 'Payments' }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(labels()).toHaveLength(1);
    expect(screen.getByText('Lisa paid you €64.20')).toBeTruthy();
    expect(screen.queryByText('Sara joined WG Dornbirn')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Members' }));
    expect(labels()).toHaveLength(3);

    await fireEvent.press(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Lisa paid you €64.20')).toBeTruthy();
    expect(screen.getByText('Anna added Dinner at Can Paco')).toBeTruthy();
  });
});

describe('Requirement: Activity by group', () => {
  test('Scenario: Open a group', async () => {
    await openActivity();
    await fireEvent.press(screen.getByRole('tab', { name: 'By group' }));
    const wgHeader = screen.getByLabelText(/^WG Dornbirn, \d+ entr/);
    expect(screen.getByLabelText(/^Mallorca Trip, \d+ entr/)).toBeTruthy();
    expect(screen.queryByText('Anna added Dinner at Can Paco')).toBeNull();

    await fireEvent.press(wgHeader);
    expect(screen.getByText('Sara joined WG Dornbirn')).toBeTruthy();
    expect(screen.queryByText('Anna added Dinner at Can Paco')).toBeNull();
    // zweite Zeile mit Tag
    expect(screen.getAllByText(/^(Today|Yesterday|\d{1,2} [A-Z][a-z]{2}) · \d\d:\d\d$/).length).toBeGreaterThan(0);
  });

  test('Scenario: Filter in the group view', async () => {
    paymentToMe();
    await openActivity();
    await fireEvent.press(screen.getByRole('tab', { name: 'By group' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Payments' }));
    expect(screen.queryByLabelText(/^WG Dornbirn, /)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Mallorca Trip, 1 entry'));
    expect(screen.getByText('Lisa paid you €64.20')).toBeTruthy();
  });
});

describe('Requirement: Open an expense from the activity', () => {
  test('Scenario: Open detail', async () => {
    await openActivity();
    await fireEvent.press(screen.getByText('Anna added Dinner at Can Paco'));
    expect(await screen.findByText('Dinner at Can Paco')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Back'));
    expect(await screen.findByText('Everything that happened in your groups')).toBeTruthy();
  });

  test('Members are not tappable', async () => {
    await openActivity();
    const row = screen.getByLabelText(/^Sara joined WG Dornbirn/);
    expect(row.props.accessibilityRole).toBeUndefined();
  });
});

describe('Requirement: Delete a payment from the activity', () => {
  const othersPayment = () =>
    settlementService.__setSettlements('mallorca-trip', [
      { id: 'p2', from: 'max', to: 'anna', amountCents: 9840, createdBy: 'max', createdAt: new Date().toISOString() },
    ]);

  test('Scenario: Delete a wrong payment', async () => {
    paymentToMe();
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openActivity();
    await fireEvent.press(screen.getByText('Lisa paid you €64.20'));
    const [title, , buttons] = alertSpy.mock.calls.at(-1);
    expect(title).toBe('Delete payment?');
    await act(async () => {
      await buttons.find((b) => b.text === 'Delete').onPress();
    });
    expect(settlementService.deleteSettlement).toHaveBeenCalledWith('p1');
    expect(screen.queryByText('Lisa paid you €64.20')).toBeNull();
    expect(settlementService.__stored()['mallorca-trip']).toEqual([]);
    alertSpy.mockRestore();
  });

  test('Scenario: Keep the payment', async () => {
    paymentToMe();
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openActivity();
    await fireEvent.press(screen.getByText('Lisa paid you €64.20'));
    const [, , buttons] = alertSpy.mock.calls.at(-1);
    expect(buttons.find((b) => b.text === 'Cancel').style).toBe('cancel');
    expect(settlementService.deleteSettlement).not.toHaveBeenCalled();
    expect(screen.getByText('Lisa paid you €64.20')).toBeTruthy();
    alertSpy.mockRestore();
  });

  test('Scenario: Payment with a former member', async () => {
    paymentToMe();
    const list = JSON.parse(JSON.stringify(mockGroups));
    const mallorca = list.find((g) => g.id === 'mallorca-trip');
    mallorca.members = mallorca.members.filter((id) => id !== 'lisa');
    groupService.__setGroups(list);
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openActivity();
    await fireEvent.press(screen.getByText('Lisa paid you €64.20'));
    const [title, text, buttons] = alertSpy.mock.calls.at(-1);
    expect(title).toBe("Payment can't be deleted");
    expect(text).toMatch(/^Lisa left Mallorca Trip\./);
    expect(buttons).toBeUndefined();
    alertSpy.mockRestore();
  });

  test('Scenario: Payment between others', async () => {
    othersPayment();
    await openActivity();
    const row = screen.getByLabelText(/^Max paid Anna €98.40/);
    expect(row.props.accessibilityRole).toBeUndefined();
  });
});

describe('Requirement: Empty activity and refresh', () => {
  test('Scenario: No groups', async () => {
    groupService.__setGroups([]);
    await render(<App />);
    await fireEvent.press(await screen.findByText('Activity'));
    expect(await screen.findByText('Nothing happened yet')).toBeTruthy();
  });

  test('Scenario: Pull to refresh', async () => {
    await openActivity();
    expect(screen.queryByText('TODAY')).toBeNull();
    await expenseService.saveExpense('mallorca-trip', {
      title: 'Taxi',
      amountCents: 4000,
      paidBy: 'max',
      createdBy: 'max',
      spentAt: '2026-06-15',
      category: 'transport',
      splitMode: 'equal',
      shares: { you: 1000, anna: 1000, lisa: 1000, max: 1000 },
    });
    await act(async () => {
      await screen.getByTestId('activityList').props.refreshControl.props.onRefresh();
    });
    expect(screen.getByText('TODAY')).toBeTruthy();
    expect(screen.getByText('Max added Taxi')).toBeTruthy();
  });
});
