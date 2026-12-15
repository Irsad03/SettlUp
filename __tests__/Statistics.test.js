/**
 * Statistics.test.js
 * Szenarien der Capability group-statistics (Change add-statistics) ohne Emulator.
 * Mallorca Trip aus den Mocks: 6 Ausgaben vom 12. bis 14. Juni, 4 Mitglieder, €1,248.60.
 * Spec: openspec/specs/group-statistics/spec.md
 */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import { groups as figmaGroups } from '../store/mockData';
import * as groupService from '../services/groupService';
import * as expenseService from '../services/expenseService';

async function openStats(groupName = 'Mallorca Trip') {
  await render(<App />);
  await fireEvent.press(await screen.findByText(groupName));
  await screen.findByText('Total spent');
  await fireEvent.press(screen.getByText('Stats'));
}

describe('Requirement: Spending by category', () => {
  test('Scenario: Categories of Mallorca Trip', async () => {
    await openStats();
    expect(await screen.findByText('SPENDING BY CATEGORY')).toBeTruthy();
    expect(screen.getByLabelText('Total €1,248.60')).toBeTruthy();

    const legend = [
      'Accommodation 50 percent, €620.00',
      'Activities 19 percent, €240.00',
      'Transport 17 percent, €210.00',
      'Food 9 percent, €120.20',
      'Groceries 5 percent, €58.40',
    ];
    for (const label of legend) expect(screen.getByLabelText(label)).toBeTruthy();

    // größte zuerst
    const shown = screen.getAllByLabelText(/ percent, /).map((n) => n.props.accessibilityLabel);
    expect(shown).toEqual(legend);
  });

  test('Scenario: Only one category', async () => {
    const wg = figmaGroups.find((g) => g.id === 'wg-dornbirn');
    groupService.__setGroups([wg]);
    await openStats('WG Dornbirn');
    expect(await screen.findByLabelText('Household 100 percent, €37.50')).toBeTruthy();
    expect(screen.getAllByLabelText(/ percent, /)).toHaveLength(1);
  });
});

describe('Requirement: Paid per person', () => {
  test('Scenario: Payers of Mallorca Trip', async () => {
    await openStats();
    const rows = screen.getAllByLabelText(/ paid €/).map((n) => n.props.accessibilityLabel);
    expect(rows).toEqual([
      'Lisa paid €620.00',
      'Anna paid €336.00',
      'You paid €268.40',
      'Max paid €24.20',
    ]);
    const width = (id) =>
      screen.getByTestId(`paid-bar-${id}`).props.style.find((s) => s.width).width;
    expect(width('lisa')).toBe('100%');
    expect(width('max')).toBe('4%');
  });

  test('Members who paid nothing are listed with €0.00', async () => {
    await openStats('WG Dornbirn');
    expect(await screen.findByLabelText('Jonas paid €37.50')).toBeTruthy();
    expect(screen.getByLabelText('You paid €0.00')).toBeTruthy();
    expect(screen.getByLabelText('Sara paid €0.00')).toBeTruthy();
  });
});

describe('Requirement: Key figures', () => {
  test('Scenario: Key figures of Mallorca Trip', async () => {
    await openStats();
    expect(screen.getByLabelText('Per person €312.15')).toBeTruthy();
    expect(screen.getByLabelText('Expenses 6')).toBeTruthy();
    expect(screen.getByLabelText('Days 3')).toBeTruthy();
  });
});

describe('Requirement: Stats without expenses', () => {
  test('Scenario: New group', async () => {
    await openStats('Ski Weekend Lech');
    expect(await screen.findByText('No expenses yet')).toBeTruthy();
    expect(screen.queryByTestId('donut')).toBeNull();
    expect(screen.queryByText('SPENDING BY CATEGORY')).toBeNull();
  });

  test('Scenario: No add button on Stats', async () => {
    await openStats();
    expect(screen.queryByLabelText('Add expense')).toBeNull();
    // erster Treffer ist der Reiter im Kopf, der zweite die Kachel
    await fireEvent.press(screen.getAllByText('Expenses')[0]);
    expect(screen.getByLabelText('Add expense')).toBeTruthy();
  });

  test('Pull to refresh shows a new expense', async () => {
    await openStats();
    expect(screen.getByLabelText('Expenses 6')).toBeTruthy();
    await expenseService.saveExpense('mallorca-trip', {
      title: 'Taxi',
      amountCents: 4000,
      paidBy: 'max',
      spentAt: '2026-06-15',
      category: 'transport',
      splitMode: 'equal',
      shares: { you: 1000, anna: 1000, lisa: 1000, max: 1000 },
    });
    await act(async () => {
      await screen.getByTestId('statsList').props.refreshControl.props.onRefresh();
    });
    expect(screen.getByLabelText('Expenses 7')).toBeTruthy();
    expect(screen.getByLabelText('Days 4')).toBeTruthy();
    expect(screen.getByLabelText('Max paid €64.20')).toBeTruthy();
  });
});
