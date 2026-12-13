/**
 * ReviewFixes.test.js
 * Szenarien aus fix-review-findings ohne Emulator: keine Knöpfe ohne Funktion, Titel-Länge,
 * „not found“ statt leerer Screens und die Error Boundary.
 * Die Items- und Equal-Szenarien stehen in UnequalSplits.test.js bzw. Expenses.test.js.
 * Specs: openspec/changes/fix-review-findings/specs/
 */
import { useState } from 'react';
import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import App from '../App';
import ErrorBoundary from '../components/ErrorBoundary';
import MemberAvatar from '../components/MemberAvatar';
import { ExpenseStoreProvider } from '../store/ExpenseStore';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import SplitExpenseScreen from '../screens/SplitExpenseScreen';

const Stack = createNativeStackNavigator();

function Home() {
  return <Text>Home screen</Text>;
}

/** Öffnet `component` direkt über einem Home-Screen, damit „Go back“ ein Ziel hat. */
async function renderScreen(name, component, params) {
  await render(
    <ExpenseStoreProvider currentUser={{ id: 'you', name: 'Emanuel' }}>
      <NavigationContainer
        initialState={{ index: 1, routes: [{ name: 'Home' }, { name, params }] }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name={name} component={component} />
        </Stack.Navigator>
      </NavigationContainer>
    </ExpenseStoreProvider>,
  );
}

async function openMallorca() {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Mallorca Trip'));
  await screen.findByText('Total spent');
}

describe('Requirement: Only working controls', () => {
  test('Scenario: Groups header', async () => {
    await render(<App />);
    expect(await screen.findByText('Mallorca Trip')).toBeTruthy();
    expect(screen.getByText('Total balance')).toBeTruthy();
    expect(screen.queryByLabelText('Notifications')).toBeNull();
  });

  test('Scenario: Invite from the group', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Invite people'));
    expect(await screen.findByText('7K4P – 2MXQ')).toBeTruthy();
  });

  test('member initials are upper case', async () => {
    await render(<MemberAvatar name="anna" color="#F4A261" />);
    expect(screen.getByText('A')).toBeTruthy();
  });
});

describe('Requirement: No receipt scan', () => {
  test('Scenario: Add expense screen', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    expect(await screen.findByLabelText('What was it for?')).toBeTruthy();
    expect(screen.queryByText('Scan receipt')).toBeNull();
    expect(screen.queryByLabelText('Scan receipt')).toBeNull();
  });
});

describe('Requirement: Expense title length', () => {
  test('Scenario: Long title', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Add expense'));
    const input = await screen.findByLabelText('What was it for?');
    expect(input.props.maxLength).toBe(60);
  });
});

describe('Requirement: Missing group or expense', () => {
  test('Scenario: Expense deleted elsewhere', async () => {
    await renderScreen('ExpenseDetail', ExpenseDetailScreen, {
      groupId: 'mallorca-trip',
      expenseId: 'deleted-dinner',
    });
    expect(await screen.findByText('Expense not found')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Go back'));
    expect(await screen.findByText('Home screen')).toBeTruthy();
  });

  test('Scenario: Split for a missing group', async () => {
    await renderScreen('SplitExpense', SplitExpenseScreen, {
      groupId: 'deleted-group',
      draft: { title: 'Dinner at Can Paco', amountCents: 9600, category: 'food', paidBy: 'you' },
    });
    expect(await screen.findByText('Group not found')).toBeTruthy();
    expect(screen.getByLabelText('Go back')).toBeTruthy();
  });
});

describe('Requirement: Error fallback', () => {
  function Boom({ broken }) {
    if (broken) throw new Error('render failed');
    return <Text>Mallorca Trip</Text>;
  }

  function Harness() {
    const [broken, setBroken] = useState(true);
    return (
      <>
        <Text onPress={() => setBroken(false)}>Fix it</Text>
        <ErrorBoundary>
          <Boom broken={broken} />
        </ErrorBoundary>
      </>
    );
  }

  test('Scenario: Unexpected error', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await render(<Harness />);
    expect(screen.getByText('Something went wrong')).toBeTruthy();

    await fireEvent.press(screen.getByText('Fix it'));
    await fireEvent.press(screen.getByLabelText('Try again'));
    expect(screen.getByText('Mallorca Trip')).toBeTruthy();
    spy.mockRestore();
  });
});
