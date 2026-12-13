/**
 * UnequalSplits.test.js
 * Prüft die Szenarien von add-unequal-splits (Pie, Items, Split done, Detail) ohne Emulator.
 * Die Griffe des Tortendiagramms werden über ihre Screenreader-Aktion bewegt (je 5 %).
 * Dazu die Items-Szenarien aus fix-review-findings (Posten anlegen, löschen, Hinweistext).
 */
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import App from '../App';

async function openSplit(digits, title) {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Mallorca Trip'));
  await fireEvent.press(await screen.findByLabelText('Add expense'));
  for (const key of digits) await fireEvent.press(screen.getByLabelText(`Key ${key}`));
  await fireEvent.changeText(screen.getByLabelText('What was it for?'), title);
  await fireEvent.press(screen.getByLabelText(/^Next: split/));
  await screen.findByText('Split it');
}

async function nudge(label, times) {
  for (let i = 0; i < times; i += 1) {
    await fireEvent(screen.getByLabelText(label), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
  }
}

async function addItem(name, amount) {
  await fireEvent.press(screen.getByLabelText('Add item'));
  await fireEvent.changeText(screen.getByLabelText('Item name'), name);
  await fireEvent.changeText(screen.getByLabelText('Item amount'), amount);
  await fireEvent.press(screen.getByLabelText('Save item'));
}

async function figma17Pie() {
  await fireEvent.press(screen.getByLabelText('Pie'));
  await nudge('Handle between You and Anna', 1);
  await nudge('Handle between Anna and Lisa', 2);
  await nudge('Handle between Lisa and Max', 1);
}

describe('Requirement: Percentage split (Pie)', () => {
  test('Scenario: Start with equal slices', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Pie'));
    expect(screen.getAllByText('€24.00 · 25%')).toHaveLength(4);
  });

  test('Scenario: Shares from Figma 17', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await figma17Pie();
    expect(screen.getAllByText('€28.80 · 30%')).toHaveLength(2);
    expect(screen.getAllByText('€19.20 · 20%')).toHaveLength(2);
  });

  test('Scenario: Leave someone out of the pie', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Pie'));
    await fireEvent.press(screen.getByLabelText('Max'));
    expect(screen.getByText('3 people')).toBeTruthy();
    expect(screen.getByText('€32.64 · 34%')).toBeTruthy();
    expect(screen.getAllByText('€31.68 · 33%')).toHaveLength(2);
    expect(screen.getByText('left out')).toBeTruthy();
  });
});

describe('Requirement: Item split', () => {
  async function figma18Items() {
    await fireEvent.press(screen.getByLabelText('Items'));
    await addItem('2x Paella', '38');
    await fireEvent.press(screen.getByLabelText('Assign to You'));
    await fireEvent.press(screen.getByLabelText('Assign to Anna'));
    await addItem('4x Sangria', '24');
    await fireEvent.press(screen.getByLabelText('Assign to All'));
    await addItem('Tapas mix', '22,00');
    await addItem('Dessert', '12');
  }

  test('Scenario: Partly assigned (Figma 18)', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await figma18Items();
    expect(screen.getByText('€62.00 of €96.00 assigned')).toBeTruthy();
    expect(screen.getByText('€34.00 left')).toBeTruthy();
    expect(within(screen.getByLabelText('Item Dessert')).getByText('not assigned')).toBeTruthy();
    const button = screen.getByLabelText('Assign all items to save');
    expect(button.props.accessibilityState.disabled).toBe(true);
  });

  test('Scenario: All items assigned', async () => {
    await openSplit('96', 'Can Paco items');
    await figma18Items();
    await fireEvent.press(screen.getByLabelText('Item Tapas mix'));
    await fireEvent.press(screen.getByLabelText('Assign to Anna'));
    await fireEvent.press(screen.getByLabelText('Item Dessert'));
    await fireEvent.press(screen.getByLabelText('Assign to Max'));

    expect(screen.getByText('€96.00 of €96.00 assigned')).toBeTruthy();
    expect(within(screen.getByLabelText('Assign to You')).getByText('€25.00')).toBeTruthy();
    expect(within(screen.getByLabelText('Assign to Anna')).getByText('€47.00')).toBeTruthy();
    expect(within(screen.getByLabelText('Assign to Lisa')).getByText('€6.00')).toBeTruthy();
    expect(within(screen.getByLabelText('Assign to Max')).getByText('€18.00')).toBeTruthy();
    expect(screen.getByLabelText('Save expense').props.accessibilityState.disabled).toBe(false);

    await fireEvent.press(screen.getByLabelText('Save expense'));
    await fireEvent.press(await screen.findByLabelText('Done'));
    await fireEvent.press(await screen.findByLabelText('Can Paco items'));
    expect(await screen.findByText('Split by items')).toBeTruthy();
    expect(screen.getByText('2x Paella')).toBeTruthy();
    expect(screen.getByText('You, Anna')).toBeTruthy();
    expect(screen.getByText('All')).toBeTruthy();
    expect(screen.getByText('€47.00')).toBeTruthy();
  });
});

describe('Requirement: Add an item', () => {
  test('Scenario: Name without amount', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Items'));
    await fireEvent.changeText(screen.getByLabelText('Item name'), 'Tapas mix');
    const save = screen.getByLabelText('Save item');
    expect(save.props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(save);
    expect(screen.queryByLabelText('Item Tapas mix')).toBeNull();
  });

  test('Scenario: Complete item', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Items'));
    await fireEvent.changeText(screen.getByLabelText('Item name'), 'Tapas mix');
    await fireEvent.changeText(screen.getByLabelText('Item amount'), '22.00');
    const save = screen.getByLabelText('Save item');
    expect(save.props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(save);
    const row = screen.getByLabelText('Item Tapas mix');
    expect(within(row).getByText('not assigned')).toBeTruthy();
    expect(within(row).getByText('€22.00')).toBeTruthy();
  });
});

describe('Requirement: Delete an item', () => {
  test('Scenario: Delete the selected item', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Items'));
    await addItem('2x Paella', '38');
    await addItem('Dessert', '12');
    await fireEvent.press(screen.getByLabelText('Item Dessert'));

    expect(screen.getByLabelText('Delete Dessert')).toBeTruthy();
    expect(screen.queryByLabelText('Delete 2x Paella')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Delete Dessert'));
    expect(screen.queryByLabelText('Item Dessert')).toBeNull();
    expect(screen.getByText('TAP AN ITEM ABOVE')).toBeTruthy();
  });
});

describe('Requirement: Item selection hint', () => {
  test('Scenario: No items yet', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Items'));
    expect(screen.getByText('ADD AN ITEM FIRST')).toBeTruthy();
    expect(screen.getByLabelText('Assign to Anna').props.accessibilityState.disabled).toBe(true);
    expect(screen.queryByText(/receipt scan/)).toBeNull();
  });

  test('Scenario: Items but none selected', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Items'));
    await addItem('2x Paella', '38');
    await addItem('Tapas mix', '22');
    await fireEvent.press(screen.getByLabelText('Delete Tapas mix'));
    expect(screen.getByText('TAP AN ITEM ABOVE')).toBeTruthy();
  });

  test('Scenario: Item selected', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Items'));
    await addItem('2x Paella', '38');
    await fireEvent.press(screen.getByLabelText('Item 2x Paella'));
    expect(screen.getByText('ASSIGN "2X PAELLA"')).toBeTruthy();
    expect(screen.getByLabelText('Assign to Anna').props.accessibilityState.disabled).toBe(false);
  });
});

describe('Requirement: Split summary', () => {
  test('Scenario: Summary from Figma 19', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await figma17Pie();
    await fireEvent.press(screen.getByLabelText('Save expense'));

    expect(await screen.findByText('Split done!')).toBeTruthy();
    expect(screen.getByText(/is now shared by 4 people/)).toBeTruthy();
    expect(screen.getByText('Anna owes you')).toBeTruthy();
    expect(screen.getByText('+€28.80')).toBeTruthy();
    expect(screen.getByText('Lisa owes you')).toBeTruthy();
    expect(screen.getAllByText('+€19.20')).toHaveLength(2);
  });

  test('Add another expense starts empty', async () => {
    await openSplit('96', 'Dinner at Can Paco');
    await fireEvent.press(screen.getByLabelText('Save expense'));
    await fireEvent.press(await screen.findByLabelText('Add another expense'));
    expect(await screen.findByText('New expense')).toBeTruthy();
    expect(screen.getByText('Next: split €0.00')).toBeTruthy();
  });
});

describe('Requirement: Split mode in the detail', () => {
  test('Scenario: Pie in the detail', async () => {
    await openSplit('96', 'Pie dinner');
    await figma17Pie();
    await fireEvent.press(screen.getByLabelText('Save expense'));
    await fireEvent.press(await screen.findByLabelText('Done'));
    await fireEvent.press(await screen.findByLabelText('Pie dinner'));

    expect(await screen.findByText('Split by shares')).toBeTruthy();
    expect(screen.getAllByText('30%')).toHaveLength(2);
    expect(screen.getAllByText('20%')).toHaveLength(2);
  });
});
