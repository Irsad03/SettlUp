/**
 * Balances.test.js
 * Szenarien der Capability group-balances (Change add-balances-screen) ohne Emulator.
 * Die Mocks spielen Supabase: „Mallorca Trip“ ergibt mit Ausgaben und Zahlungen die Salden aus
 * Figma 08 (Anna +120.35, You +64.20, Lisa −86.15, Max −98.40).
 * Spec: openspec/changes/add-balances-screen/specs/group-balances/spec.md
 */
import { Share } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import { formatMoney } from '../logic/formatMoney';
import * as authService from '../services/authService';
import * as expenseService from '../services/expenseService';
import * as groupService from '../services/groupService';
import * as settlementService from '../services/settlementService';
import { settlements as mallorcaSettlements } from '../logic/fixtures/mallorcaTrip';

const eur = (cents) => formatMoney(cents, { signed: true });
const LISA = { id: 'lisa', name: 'Lisa', email: 'lisa@example.com' };

async function openBalances(groupName = 'Mallorca Trip') {
  await render(<App />);
  await fireEvent.press(await screen.findByText(groupName));
  await screen.findByText('Total spent');
  await fireEvent.press(screen.getByText('Balances'));
  await screen.findByText('Settle up');
}

function localDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

describe('Requirement: Balances per member', () => {
  test('Scenario: Balances of Mallorca Trip', async () => {
    await openBalances();
    expect(screen.getByLabelText(`Anna ${eur(12035)}`)).toBeTruthy();
    expect(screen.getByLabelText(`You ${eur(6420)}`)).toBeTruthy();
    expect(screen.getByLabelText(`Lisa ${eur(-8615)}`)).toBeTruthy();
    expect(screen.getByLabelText(`Max ${eur(-9840)}`)).toBeTruthy();
    expect(screen.getByTestId('bar-anna').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ width: '100%' })]),
    );
    expect(screen.getByTestId('bar-max').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ width: '82%' })]),
    );
    expect(screen.queryByText('Add expense')).toBeNull();
  });

  test('Scenario: Payments count in the balances', async () => {
    settlementService.__setSettlements('mallorca-trip', [
      ...mallorcaSettlements,
      { id: 'paid-1', from: 'max', to: 'anna', amountCents: 9840 },
    ]);
    await openBalances();
    expect(screen.getByLabelText(`Max ${eur(0)}`)).toBeTruthy();
    expect(screen.getByLabelText(`Anna ${eur(2195)}`)).toBeTruthy();
    expect(screen.getByText('2 payments')).toBeTruthy();
  });
});

describe('Requirement: Settle up suggestions', () => {
  test('Scenario: Three payments for Mallorca Trip', async () => {
    await openBalances();
    expect(screen.getByText('3 payments')).toBeTruthy();
    expect(screen.getByLabelText('Max pays Anna €98.40')).toBeTruthy();
    expect(screen.getByLabelText('Lisa pays you €64.20')).toBeTruthy();
    expect(screen.getByLabelText('Lisa pays Anna €21.95')).toBeTruthy();
  });

  test('Scenario: Nothing to settle', async () => {
    await openBalances('Ski Weekend Lech');
    expect(screen.getByText('All square!')).toBeTruthy();
    expect(screen.queryByText(/Mark as paid/)).toBeNull();
  });
});

describe('Requirement: Mark as paid', () => {
  test('Scenario: Lisa marks her payment to Emanuel', async () => {
    authService.__setUser(LISA);
    await openBalances();
    await fireEvent.press(screen.getByLabelText('Mark as paid: You pay Emanuel'));
    expect(await screen.findByText('2 payments')).toBeTruthy();
    expect(screen.getByLabelText(`You ${eur(-2195)}`)).toBeTruthy();
    expect(screen.getByLabelText(`Emanuel ${eur(0)}`)).toBeTruthy();
    expect(settlementService.markAsPaid).toHaveBeenCalledWith('mallorca-trip', {
      from: 'lisa',
      to: 'you',
      amountCents: 6420,
    });
  });

  test('Scenario: Only payer and receiver see the button', async () => {
    await openBalances();
    expect(screen.getByLabelText('Max pays Anna €98.40')).toBeTruthy();
    expect(screen.queryByLabelText('Mark as paid: Max pays Anna')).toBeNull();
    expect(screen.queryByLabelText('Mark as paid: Lisa pays Anna')).toBeNull();
    expect(screen.getByLabelText('Mark as paid: Lisa pays you')).toBeTruthy();
  });

  test('Scenario: Other members see the payment', async () => {
    await openBalances();
    expect(screen.getByText('3 payments')).toBeTruthy();
    settlementService.__setSettlements('mallorca-trip', [
      ...mallorcaSettlements,
      { id: 'by-max', from: 'max', to: 'anna', amountCents: 9840 },
    ]);
    await act(async () => {
      await screen.getByTestId('balancesList').props.refreshControl.props.onRefresh();
    });
    expect(await screen.findByLabelText(`Max ${eur(0)}`)).toBeTruthy();
    expect(screen.queryByLabelText('Max pays Anna €98.40')).toBeNull();
  });

  test('Scenario: No connection while marking', async () => {
    await openBalances();
    settlementService.__failNext('No connection to the server. Check your internet.');
    await fireEvent.press(screen.getByLabelText('Mark as paid: Lisa pays you'));
    expect(
      await screen.findByText('No connection to the server. Check your internet.'),
    ).toBeTruthy();
    expect(screen.getByText('3 payments')).toBeTruthy();
    expect(screen.getByLabelText(`You ${eur(6420)}`)).toBeTruthy();
  });
});

describe('Requirement: Undo a payment', () => {
  test('Scenario: Undo right after marking', async () => {
    authService.__setUser(LISA);
    await openBalances();
    await fireEvent.press(screen.getByLabelText('Mark as paid: You pay Emanuel'));
    expect(await screen.findByText('Payment recorded')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Undo'));
    expect(await screen.findByText('3 payments')).toBeTruthy();
    expect(screen.getByLabelText(`You ${eur(-8615)}`)).toBeTruthy();
    expect(screen.getByLabelText(`Emanuel ${eur(6420)}`)).toBeTruthy();
    expect(settlementService.undoSettlement).toHaveBeenCalledWith('settlement-1');
  });
});

describe('Requirement: All square', () => {
  // Gruppe mit genau den Salden aus Figma 08, aber ohne frühere Zahlungen; erste Ausgabe vor 7 Tagen.
  async function settleAlmostAll() {
    const { groups } = await groupService.fetchGroups({ id: 'you', name: 'Emanuel' });
    const mallorca = groups.find((g) => g.id === 'mallorca-trip');
    groupService.__setGroups([{ ...mallorca, id: 'trip', expenses: [], settlements: [] }]);
    await expenseService.saveExpense('trip', {
      title: 'Boat tour',
      paidBy: 'anna',
      amountCents: 12035,
      spentAt: localDate(6), // erster Ausgabentag und heute mitgezählt: 7 days
      category: 'activities',
      splitMode: 'equal',
      shares: { lisa: 2195, max: 9840 },
    });
    await expenseService.saveExpense('trip', {
      title: 'Rental car',
      paidBy: 'you',
      amountCents: 6420,
      spentAt: localDate(5),
      category: 'transport',
      splitMode: 'equal',
      shares: { lisa: 6420 },
    });
    settlementService.__setSettlements('trip', [
      { id: 'p1', from: 'max', to: 'anna', amountCents: 9840 },
      { id: 'p2', from: 'lisa', to: 'you', amountCents: 6420 },
    ]);
    expenseService.saveExpense.mockClear();
  }

  test('Scenario: Last payment of Mallorca Trip', async () => {
    await settleAlmostAll();
    authService.__setUser(LISA);
    await openBalances();
    await fireEvent.press(screen.getByLabelText('Mark as paid: You pay Anna'));
    expect(await screen.findByText('Mallorca Trip is settled.', { exact: false })).toBeTruthy();
    expect(screen.getByLabelText('3 payments')).toBeTruthy();
    expect(screen.getByLabelText('€184.55 settled')).toBeTruthy();
    expect(screen.getByLabelText('7 days')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Back to group'));
    expect(await screen.findByText('Nobody owes anybody anything.')).toBeTruthy();
  });

  test('Scenario: Undo the last payment on All square', async () => {
    await settleAlmostAll();
    authService.__setUser(LISA);
    await openBalances();
    await fireEvent.press(screen.getByLabelText('Mark as paid: You pay Anna'));
    await fireEvent.press(await screen.findByLabelText('Undo'));
    expect(await screen.findByText('1 payment')).toBeTruthy();
    expect(screen.getByLabelText('Mark as paid: You pay Anna')).toBeTruthy();
    expect(settlementService.undoSettlement).toHaveBeenCalledWith('settlement-1');
  });

  test('Scenario: Share the result', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    await settleAlmostAll();
    authService.__setUser(LISA);
    await openBalances();
    await fireEvent.press(screen.getByLabelText('Mark as paid: You pay Anna'));
    await fireEvent.press(await screen.findByLabelText('Share with the group'));
    expect(share).toHaveBeenCalledWith({
      message:
        'Mallorca Trip is settled on SettlUp: 3 payments, €184.55. Nobody owes anybody anything.',
    });
    share.mockRestore();
  });
});

afterEach(async () => {
  await act(async () => {});
});
