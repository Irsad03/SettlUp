/**
 * App.test.js
 * Prüft die Szenarien der Capability app-shell (Change add-app-shell) ohne Emulator.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';

describe('Requirement: Tab navigation', () => {
  test('Scenario: App opens on Groups', async () => {
    await render(<App />);
    expect(await screen.findByText('Your groups')).toBeTruthy();
    expect(screen.getByText('Activity')).toBeTruthy();
    expect(screen.getByText('All expenses')).toBeTruthy();
    expect(screen.getByText('Profile')).toBeTruthy();
  });

  test('Scenario: Switch to Profile', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('Profile'));
    expect(await screen.findByText('Log out')).toBeTruthy();
    expect(screen.getByText('emanuel@example.com')).toBeTruthy();
  });
});

describe('Requirement: Group navigation', () => {
  test('Scenario: Back to the list', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('Mallorca Trip'));
    await fireEvent.press(await screen.findByLabelText('Back'));
    expect(await screen.findByText('Your groups')).toBeTruthy();
  });
});

describe('Requirement: Group balances on the start screen', () => {
  test('Scenario: Balances from Figma 02', async () => {
    await render(<App />);
    expect(await screen.findByText('+€51.70')).toBeTruthy();
    expect(screen.getByText('+€64.20')).toBeTruthy();
    expect(screen.getByText('−€12.50')).toBeTruthy();
    expect(screen.getByText('€0.00')).toBeTruthy();
  });
});

describe('Requirement: Add expense button', () => {
  test('Scenario: Open and close Add expense', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('Mallorca Trip'));
    expect(await screen.findByText('€1,248.60')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Add expense'));
    expect(await screen.findByText('New expense')).toBeTruthy();
    expect(screen.getAllByText('Mallorca Trip').length).toBeGreaterThan(0);

    await fireEvent.press(screen.getByLabelText('Close'));
    expect(await screen.findByText('€1,248.60')).toBeTruthy();
  });
});
