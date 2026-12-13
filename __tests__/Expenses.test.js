/**
 * Expenses.test.js
 * Prüft die Szenarien der Capabilities expenses und expense-splitting (Change add-expenses)
 * ohne Emulator, mit den Beispieldaten aus Figma 06.
 */
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import App from '../App';

async function openMallorca() {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Mallorca Trip'));
  await screen.findByText('€1,248.60');
}

async function typeAmount(digits) {
  for (const key of digits) {
    await fireEvent.press(screen.getByLabelText(key === '.' ? 'Key .' : `Key ${key}`));
  }
}

describe('Requirement: Expense list by day', () => {
  test('Scenario: Rows from Figma 06', async () => {
    await openMallorca();
    const dinner = within(screen.getByLabelText('Dinner at Can Paco'));
    expect(dinner.getByText('Anna paid')).toBeTruthy();
    expect(dinner.getByText('€96.00')).toBeTruthy();
    expect(dinner.getByText('you owe €24.00')).toBeTruthy();

    const groceries = within(screen.getByLabelText('Groceries Mercadona'));
    expect(groceries.getByText('You paid')).toBeTruthy();
    expect(groceries.getByText('you lent €43.80')).toBeTruthy();
  });
});

describe('Requirement: Add an expense', () => {
  test('Scenario: Enter Dinner at Can Paco', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    await typeAmount('96');
    await fireEvent.changeText(screen.getByLabelText('What was it for?'), 'Dinner at Can Paco');
    expect(screen.getByText('€96.00')).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
    expect(screen.getByText('Next: split €96.00')).toBeTruthy();
  });

  test('Scenario: No amount yet', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    await fireEvent.changeText(screen.getByLabelText('What was it for?'), 'Pizza night');
    const next = screen.getByLabelText('Next: split €0.00');
    expect(next.props.accessibilityState.disabled).toBe(true);
  });

  test('Scenario: Saved expense updates the group', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    await typeAmount('42');
    await fireEvent.changeText(screen.getByLabelText('What was it for?'), 'Pizza night');
    await fireEvent.press(screen.getByText('Next: split €42.00'));

    expect(await screen.findByText('Split it')).toBeTruthy();
    expect(screen.getAllByText('€10.50')).toHaveLength(5);
    await fireEvent.press(screen.getByText('Save expense'));
    expect(await screen.findByText('Split done!')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Done'));

    const pizza = within(await screen.findByLabelText('Pizza night'));
    expect(pizza.getByText('you lent €31.50')).toBeTruthy();
    expect(screen.getByText('€1,290.60')).toBeTruthy();
    expect(screen.getByText('+€95.70')).toBeTruthy();
  });

  test('another payer can be chosen', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    await fireEvent.press(screen.getByLabelText('You paid, change payer'));
    await fireEvent.press(screen.getByLabelText('Paid by Lisa'));
    expect(screen.getByText('Lisa paid')).toBeTruthy();
  });
});

describe('Requirement: Equal split', () => {
  async function openSplit(digits, title) {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    await typeAmount(digits);
    await fireEvent.changeText(screen.getByLabelText('What was it for?'), title);
    await fireEvent.press(screen.getByLabelText(/^Next: split/));
    await screen.findByText('Split it');
  }

  test('Scenario: Four people (Figma 16)', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    expect(screen.getByText(/4 people/)).toBeTruthy();
    expect(screen.getAllByText('€24.00')).toHaveLength(5);
  });

  test('Scenario: Leave someone out', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Max'));
    expect(screen.getByText(/3 people/)).toBeTruthy();
    expect(screen.getAllByText('€32.00')).toHaveLength(4);
    expect(screen.getByText('—')).toBeTruthy();
  });

  test('Scenario: Uneven cents (fix-review-findings)', async () => {
    await openSplit('100', 'Boat tour Dragonera');
    await fireEvent.press(screen.getByLabelText('Max'));
    expect(screen.getByText('€33.33–€33.34')).toBeTruthy();
    expect(screen.getByText('€33.34')).toBeTruthy();
    expect(screen.getAllByText('€33.33')).toHaveLength(2);
  });

  test('Scenario: Nobody selected', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    for (const name of ['You', 'Anna', 'Lisa', 'Max']) {
      await fireEvent.press(screen.getByLabelText(name));
    }
    expect(screen.getByLabelText('Save expense').props.accessibilityState.disabled).toBe(true);
  });
});

describe('Requirement: Expense detail', () => {
  test('Scenario: Detail from Figma 07', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    expect(await screen.findByText('Paid by')).toBeTruthy();
    expect(screen.getAllByText('Anna')).toHaveLength(2);
    expect(screen.getByText('Split equally')).toBeTruthy();
    expect(screen.getByText('€96.00')).toBeTruthy();
    expect(screen.getAllByText('€24.00')).toHaveLength(4);
  });
});

describe('Requirement: Edit and delete an expense', () => {
  test('Scenario: Change the amount', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Edit expense'));
    expect(await screen.findByText('Edit expense')).toBeTruthy();
    expect(screen.getByDisplayValue('Dinner at Can Paco')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Backspace'));
    await fireEvent.press(screen.getByLabelText('Backspace'));
    await typeAmount('100');
    await fireEvent.press(screen.getByText('Next: split €100.00'));
    await fireEvent.press(await screen.findByText('Save expense'));

    expect(await screen.findByText('€100.00')).toBeTruthy();
    expect(screen.getAllByText('€25.00')).toHaveLength(4);
  });

  test('Scenario: Delete', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Delete expense'));

    const buttons = alertSpy.mock.calls[0][2];
    await act(async () => {
      buttons.find((b) => b.style === 'destructive').onPress();
    });

    expect(await screen.findByText('€1,152.60')).toBeTruthy();
    expect(screen.queryByLabelText('Dinner at Can Paco')).toBeNull();
    alertSpy.mockRestore();
  });
});
