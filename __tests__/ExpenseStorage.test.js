/**
 * ExpenseStorage.test.js
 * Szenarien des Changes add-expense-storage ohne Emulator: Der Mock von expenseService spielt
 * Supabase und merkt sich alles bis zum Testende. „Neustart“ heißt: App abbauen und neu rendern.
 * Spec: openspec/changes/add-expense-storage/specs/expenses/spec.md
 */
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import App from '../App';
import * as expenseService from '../services/expenseService';

async function openMallorca() {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Mallorca Trip'));
  await screen.findByText('€1,248.60');
}

async function typeAmount(digits) {
  for (const key of digits) {
    await fireEvent.press(screen.getByLabelText(`Key ${key}`));
  }
}

async function enterExpense(digits, title) {
  await fireEvent.press(screen.getByLabelText('Add expense'));
  await typeAmount(digits);
  await fireEvent.changeText(screen.getByLabelText('What was it for?'), title);
  await fireEvent.press(screen.getByLabelText(/^Next: split/));
  await screen.findByText('Split it');
}

describe('Requirement: Expenses are stored', () => {
  test('Scenario: Expense survives a restart', async () => {
    await openMallorca();
    await enterExpense('42', 'Pizza night');
    await fireEvent.press(screen.getByText('Save expense'));
    await fireEvent.press(await screen.findByLabelText('Done'));
    await screen.findByLabelText('Pizza night');

    await act(async () => {
      screen.unmount();
    });
    await render(<App />);
    await fireEvent.press(await screen.findByText('Mallorca Trip'));
    // Nach dem Neustart steht „Total spent“ schon mit Pizza night da.
    expect(await screen.findByText('€1,290.60')).toBeTruthy();
    const pizza = within(screen.getByLabelText('Pizza night'));
    expect(pizza.getByText('you lent €31.50')).toBeTruthy();
    expect(expenseService.saveExpense).toHaveBeenCalledTimes(1);
  });

  test('Scenario: Edit survives a restart', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Edit expense'));
    await fireEvent.press(await screen.findByLabelText('Backspace'));
    await fireEvent.press(screen.getByLabelText('Backspace'));
    await typeAmount('100');
    await fireEvent.press(screen.getByText('Next: split €100.00'));
    await fireEvent.press(await screen.findByText('Save expense'));
    await screen.findByText('€100.00');

    const stored = expenseService.__stored()['mallorca-trip'];
    const dinner = stored.find((e) => e.title === 'Dinner at Can Paco');
    expect(dinner.amountCents).toBe(10000);
    expect(Object.values(dinner.shares)).toEqual([2500, 2500, 2500, 2500]);
  });

  test('Scenario: Delete survives a restart', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Delete expense'));
    await act(async () => {
      await alertSpy.mock.calls[0][2].find((b) => b.style === 'destructive').onPress();
    });
    await screen.findByText('€1,152.60');
    alertSpy.mockRestore();

    const stored = expenseService.__stored()['mallorca-trip'];
    expect(stored.some((e) => e.title === 'Dinner at Can Paco')).toBe(false);
  });
});

describe('Requirement: Group members share expenses', () => {
  test("Scenario: Lisa sees Anna's expense (after reload)", async () => {
    await openMallorca();
    const before = screen.getByText('+€64.20');
    expect(before).toBeTruthy();

    // Anna speichert auf ihrem Handy „Sunset boat tour“ über €240.00, gleich auf 4 Personen.
    await expenseService.saveExpense('mallorca-trip', {
      title: 'Sunset boat tour',
      amountCents: 24000,
      paidBy: 'anna',
      spentAt: '2026-06-14',
      category: 'activities',
      splitMode: 'equal',
      shares: { you: 6000, anna: 6000, lisa: 6000, max: 6000 },
    });

    // Nach unten ziehen in der Gruppe
    const { refreshControl } = screen.getByTestId('groupExpenseList').props;
    await act(async () => {
      await refreshControl.props.onRefresh();
    });

    const row = within(await screen.findByLabelText('Sunset boat tour'));
    expect(row.getByText('Anna paid')).toBeTruthy();
    expect(row.getByText('you owe €60.00')).toBeTruthy();
    // Scenario: Balances follow shared expenses (€60.00 weniger)
    expect(screen.getByText('+€4.20')).toBeTruthy();
  });
});

describe('Requirement: Saving can fail safely', () => {
  test('Scenario: No connection while saving', async () => {
    await openMallorca();
    await enterExpense('96', 'Dinner at Can Paco');
    expenseService.__failNext('No connection to the server. Check your internet.');
    await fireEvent.press(screen.getByText('Save expense'));

    expect(
      await screen.findByText('No connection to the server. Check your internet.'),
    ).toBeTruthy();
    expect(screen.getByText('Split it')).toBeTruthy();
    expect(screen.getAllByText('€24.00')).toHaveLength(5);

    // Zweiter Versuch klappt, gespeichert wird genau einmal.
    await fireEvent.press(screen.getByText('Save expense'));
    expect(await screen.findByText('Split done!')).toBeTruthy();
    expect(
      expenseService.__stored()['mallorca-trip'].filter((e) => e.title === 'Dinner at Can Paco'),
    ).toHaveLength(2);
  });

  test('Scenario: Button disabled while saving', async () => {
    await openMallorca();
    await enterExpense('96', 'Dinner at Can Paco');

    let finish;
    expenseService.saveExpense.mockImplementationOnce(
      (groupId, expense) =>
        new Promise((resolve) => {
          finish = () => resolve({ ...expense, id: 'slow-1', createdAt: Date.now() });
        }),
    );
    // Nicht awaiten: der Handler wartet auf den Server, der erst mit finish() antwortet.
    const pressing = fireEvent.press(screen.getByText('Save expense'));
    const button = await screen.findByLabelText('Saving…');
    expect(button.props.accessibilityState.disabled).toBe(true);
    fireEvent.press(button);
    expect(expenseService.saveExpense).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await pressing;
    });
    expect(await screen.findByText('Split done!')).toBeTruthy();
  });

  test('delete failure keeps the expense and shows the message', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Delete expense'));
    expenseService.__failNext('No connection to the server. Check your internet.');
    await act(async () => {
      await alertSpy.mock.calls[0][2].find((b) => b.style === 'destructive').onPress();
    });
    expect(
      await screen.findByText('No connection to the server. Check your internet.'),
    ).toBeTruthy();
    expect(screen.getByText('Paid by')).toBeTruthy();
    alertSpy.mockRestore();
  });
});
