/**
 * AllExpenses.test.js
 * Szenarien der Capability all-expenses (Change add-all-expenses) ohne Emulator.
 * Die Mocks liefern die Gruppen aus Figma 02: „Mallorca Trip“ (6 Ausgaben, Figma 06),
 * „WG Dornbirn“ (Cleaning supplies) und „Ski Weekend Lech“ (keine Ausgaben).
 * Spec: openspec/specs/all-expenses/spec.md
 */
import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import { groups as figmaGroups } from '../store/mockData';
import * as groupService from '../services/groupService';
import * as expenseService from '../services/expenseService';

async function openAllExpenses() {
  await render(<App />);
  await screen.findByText('Your groups');
  await fireEvent.press(screen.getByText('All expenses'));
  await screen.findByText('All expenses from all your groups');
}

const tile = (label) => screen.getByLabelText(new RegExp(`^${label} `)).props.accessibilityLabel;

async function pullToRefresh() {
  await act(async () => {
    await screen.getByTestId('allExpenseList').props.refreshControl.props.onRefresh();
  });
}

describe('Requirement: Expenses of all groups', () => {
  test('Scenario: Expenses from two groups', async () => {
    await openAllExpenses();
    expect(screen.getAllByText('Mallorca Trip · Anna paid').length).toBeGreaterThan(0);
    expect(screen.getByText('WG Dornbirn · Jonas paid')).toBeTruthy();
    expect(screen.getByLabelText('Dinner at Can Paco')).toBeTruthy();
    expect(screen.getByLabelText('Cleaning supplies')).toBeTruthy();
    expect(screen.getByText('you owe €24.00')).toBeTruthy();

    // neuester Tag zuerst: Cleaning supplies (20 Nov) vor Dinner at Can Paco (14 Jun)
    const headings = screen.getAllByText(/^(\d{1,2} [A-Z][a-z]{2}|TODAY|YESTERDAY)$/i);
    expect(headings[0].props.children).toBe('20 NOV');
  });

  test('Scenario: Alone in a group', async () => {
    const fuel = {
      id: 'fuel',
      title: 'Fuel',
      category: 'transport',
      amountCents: 6000,
      paidBy: 'you',
      spentAt: '2026-12-10',
      shares: { you: 6000 },
    };
    groupService.__setGroups([{ ...figmaGroups[2], id: 'road-trip', name: 'Road Trip', members: ['you'] }]);
    expenseService.fetchExpenses.mockImplementationOnce(async () => ({ 'road-trip': [fuel] }));
    await openAllExpenses();
    expect(screen.getByLabelText('Fuel')).toBeTruthy();
    expect(screen.getByText('only you')).toBeTruthy();
    expect(screen.queryByText('not involved')).toBeNull();
  });

  test('Scenario: No expenses yet', async () => {
    groupService.__setGroups([{ ...figmaGroups[2], expenses: [] }]);
    await openAllExpenses();
    expect(screen.getByText('No expenses yet')).toBeTruthy();
    expect(tile('Expenses')).toBe('Expenses 0');
    expect(tile('Total')).toBe('Total €0.00');
  });
});

describe('Requirement: Filter by group', () => {
  test('Scenario: Only Mallorca Trip', async () => {
    await openAllExpenses();
    const chip = screen.getByRole('button', { name: 'Mallorca Trip' });
    await fireEvent.press(chip);

    expect(screen.getByRole('button', { name: 'Mallorca Trip' }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(screen.queryByLabelText('Cleaning supplies')).toBeNull();
    expect(screen.getByLabelText('Airbnb Palma')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByLabelText('Cleaning supplies')).toBeTruthy();
  });

  test('Scenario: Selected group is gone', async () => {
    await openAllExpenses();
    await fireEvent.press(screen.getByRole('button', { name: 'WG Dornbirn' }));
    expect(screen.queryByLabelText('Dinner at Can Paco')).toBeNull();

    groupService.__setGroups(figmaGroups.filter((g) => g.id !== 'wg-dornbirn'));
    await pullToRefresh();

    expect(screen.queryByRole('button', { name: 'WG Dornbirn' })).toBeNull();
    expect(screen.getByRole('button', { name: 'All' }).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(screen.getByLabelText('Dinner at Can Paco')).toBeTruthy();
  });
});

describe('Requirement: Totals', () => {
  test('Scenario: Totals of Mallorca Trip', async () => {
    await openAllExpenses();
    expect(tile('Total')).toBe('Total €1,286.10');
    expect(tile('Your share')).toBe('Your share €324.65');
    expect(tile('Expenses')).toBe('Expenses 7');

    await fireEvent.press(screen.getByRole('button', { name: 'Mallorca Trip' }));
    expect(tile('Total')).toBe('Total €1,248.60');
    expect(tile('Your share')).toBe('Your share €312.15');
    expect(tile('Expenses')).toBe('Expenses 6');
  });

  test('Scenario: Two currencies', async () => {
    groupService.__setGroups(
      figmaGroups.map((g) => (g.id === 'wg-dornbirn' ? { ...g, currency: 'CHF' } : g)),
    );
    await openAllExpenses();
    expect(tile('Total')).toBe('Total €1,248.60, CHF 37.50');
    expect(tile('Your share')).toBe('Your share €312.15, CHF 12.50');
    expect(tile('Expenses')).toBe('Expenses 7');
    // Zeile der Ausgabe in CHF, nicht in €
    expect(screen.getAllByText('CHF 37.50').length).toBe(2);
  });
});

describe('Requirement: Open an expense', () => {
  test('Scenario: Open and go back', async () => {
    await openAllExpenses();
    await fireEvent.press(screen.getByRole('button', { name: 'Mallorca Trip' }));
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    expect(await screen.findByLabelText('Delete expense')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Back'));
    expect(await screen.findByText('All expenses from all your groups')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mallorca Trip' }).props.accessibilityState).toEqual({
      selected: true,
    });
  });

  test('Scenario: Deleted from the detail', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openAllExpenses();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Delete expense'));

    const buttons = alertSpy.mock.calls[0][2];
    await act(async () => {
      buttons.find((b) => b.style === 'destructive').onPress();
    });

    expect(await screen.findByText('All expenses from all your groups')).toBeTruthy();
    expect(screen.queryByLabelText('Dinner at Can Paco')).toBeNull();
    expect(tile('Expenses')).toBe('Expenses 6');
    expect(expenseService.deleteExpense).toHaveBeenCalledWith('mallorca-dinner-at-can-paco');
    alertSpy.mockRestore();
  });
});

describe('Requirement: Expenses by group', () => {
  test('Scenario: Open a group', async () => {
    await openAllExpenses();
    expect(screen.getByRole('tab', { name: 'By day' }).props.accessibilityState).toEqual({
      selected: true,
    });
    await fireEvent.press(screen.getByRole('tab', { name: 'By group' }));
    // alle zu: Köpfe sichtbar, keine Zeilen
    expect(screen.getByLabelText('Mallorca Trip, 6 expenses')).toBeTruthy();
    expect(screen.getByLabelText('WG Dornbirn, 1 expense')).toBeTruthy();
    expect(screen.queryByLabelText('Dinner at Can Paco')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Mallorca Trip, 6 expenses'));
    expect(screen.getByLabelText('Dinner at Can Paco')).toBeTruthy();
    expect(screen.queryByLabelText('Cleaning supplies')).toBeNull();
    expect(screen.getAllByText(/^\d{1,2} [A-Z][a-z]{2} · /).length).toBe(6);

    await fireEvent.press(screen.getByLabelText('Mallorca Trip, 6 expenses'));
    expect(screen.queryByLabelText('Dinner at Can Paco')).toBeNull();
  });
});
