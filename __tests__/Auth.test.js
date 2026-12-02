/**
 * Auth.test.js
 * Szenarien der Capability auth (Change add-auth) ohne Emulator.
 * Supabase ist durch services/__mocks__/authService.js ersetzt.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import App from '../App';
import * as authService from '../services/authService';

beforeEach(() => {
  authService.__setUser(null);
});

describe('Requirement: Welcome screen', () => {
  test('Scenario: First start (Figma 01)', async () => {
    await render(<App />);
    expect(await screen.findByText('SettlUp')).toBeTruthy();
    expect(screen.getByText(/Split group expenses\./)).toBeTruthy();
    expect(screen.getByText('Welcome')).toBeTruthy();
    expect(screen.getByText('Get started')).toBeTruthy();
    expect(screen.getByText('I already have an account')).toBeTruthy();
  });

  test('Scenario: Open sign in', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('I already have an account'));
    expect(await screen.findByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
  });
});

describe('Requirement: Sign up', () => {
  test('Scenario: Create account', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('Get started'));
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Emanuel');
    await fireEvent.changeText(screen.getByLabelText('Email'), 'emanuel@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret12');
    await fireEvent.press(screen.getByLabelText('Create account'));

    expect(await screen.findByText('Hi, Emanuel')).toBeTruthy();
    expect(authService.signUp).toHaveBeenCalledWith({
      name: 'Emanuel',
      email: 'emanuel@example.com',
      password: 'secret12',
    });
  });

  test('Scenario: Password too short', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('Get started'));
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Emanuel');
    await fireEvent.changeText(screen.getByLabelText('Email'), 'emanuel@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), '123');

    expect(screen.getByText('At least 6 characters')).toBeTruthy();
    expect(screen.getByLabelText('Create account').props.accessibilityState.disabled).toBe(true);
  });
});

describe('Requirement: Sign in', () => {
  async function signInWith(password) {
    await render(<App />);
    await fireEvent.press(await screen.findByText('I already have an account'));
    await fireEvent.changeText(screen.getByLabelText('Email'), 'emanuel@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), password);
    await fireEvent.press(screen.getByLabelText('Sign in'));
  }

  test('Scenario: Sign in', async () => {
    await signInWith('secret12');
    expect(await screen.findByText('Hi, Emanuel')).toBeTruthy();
    expect(screen.getByText('Mallorca Trip')).toBeTruthy();
  });

  test('Scenario: Wrong password', async () => {
    await signInWith('wrong-password');
    expect(await screen.findByText('Email or password is wrong')).toBeTruthy();
    expect(screen.getByLabelText('Email').props.value).toBe('emanuel@example.com');
  });
});

describe('Requirement: Stay signed in', () => {
  test('Scenario: Restart the app', async () => {
    authService.__reset(); // Emanuel hat eine gespeicherte Session
    await render(<App />);
    expect(await screen.findByText('Hi, Emanuel')).toBeTruthy();
    expect(screen.queryByText('Get started')).toBeNull();
  });
});

describe('Requirement: Log out', () => {
  test('Scenario: Log out', async () => {
    authService.__reset();
    await render(<App />);
    await fireEvent.press(await screen.findByText('Profile'));
    expect(await screen.findByText('emanuel@example.com')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Log out'));

    await waitFor(() => expect(screen.getByText('Get started')).toBeTruthy());
    expect(authService.signOut).toHaveBeenCalled();
  });
});
