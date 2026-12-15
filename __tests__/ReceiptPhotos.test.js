/**
 * ReceiptPhotos.test.js
 * Szenarien der Capability receipt-photos (Change add-receipt-photos) ohne Emulator.
 * expo-image-picker ist in jest.setup.js gemockt; jeder Test legt fest, was Kamera und Galerie
 * liefern. Hochladen, Links und Löschen spielt services/__mocks__/receiptService.js.
 * „Not a member“ prüft die Datenbank (Storage-Regeln), siehe Migration und Emulator-Test.
 * Spec: openspec/specs/receipt-photos/spec.md
 */
import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import App from '../App';
import { CAMERA_DENIED } from '../components/ReceiptPicker';
import * as expenseService from '../services/expenseService';
import * as receiptService from '../services/receiptService';

const PHOTO = 'file:///cache/receipt.jpg';
const NEW_PHOTO = 'file:///cache/receipt-2.jpg';
const SAVED_PATH = 'mallorca-trip/dinner.jpg';
const originalFetch = expenseService.fetchExpenses.getMockImplementation();

afterEach(() => {
  expenseService.fetchExpenses.mockImplementation(originalFetch);
  jest.restoreAllMocks();
});

async function openMallorca() {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Mallorca Trip'));
  await screen.findByText('€1,248.60');
}

/** „Dinner at Can Paco“ hat schon ein Foto (z. B. von Emanuel gespeichert). */
function dinnerHasReceipt() {
  const data = expenseService.__stored();
  data['mallorca-trip'].find((e) => e.title === 'Dinner at Can Paco').receiptPath = SAVED_PATH;
  expenseService.fetchExpenses.mockImplementation(async (ids) =>
    Object.fromEntries(ids.map((id) => [id, data[id] ?? []])),
  );
}

async function startPizza() {
  await openMallorca();
  await fireEvent.press(screen.getByLabelText('Add expense'));
  for (const key of '42') await fireEvent.press(screen.getByLabelText(`Key ${key}`));
  await fireEvent.changeText(screen.getByLabelText('What was it for?'), 'Pizza night');
}

/** Tippt die Zeile/den Button und wählt im Alert `choice`. */
async function choose(alertSpy, label, choice) {
  await fireEvent.press(screen.getByLabelText(label));
  const buttons = alertSpy.mock.calls[alertSpy.mock.calls.length - 1][2];
  await act(async () => {
    await buttons.find((b) => b.text === choice).onPress();
  });
}

async function saveNewExpense() {
  await fireEvent.press(screen.getByText('Next: split €42.00'));
  await screen.findByText('Split it');
  await fireEvent.press(screen.getByText('Save expense'));
}

describe('Requirement: Attach a receipt photo', () => {
  test('Scenario: Pick from gallery', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: PHOTO }] });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Choose from gallery');

    expect(alertSpy.mock.calls[0][2].map((b) => b.text)).toEqual([
      'Take photo',
      'Choose from gallery',
      'Cancel',
    ]);
    expect(screen.getByLabelText('Receipt preview').props.source).toEqual({ uri: PHOTO });
    expect(screen.getByLabelText('Remove receipt photo')).toBeTruthy();
    expect(screen.queryByLabelText('Add receipt photo')).toBeNull();
  });

  test('Cancel in the gallery keeps the expense without photo', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Choose from gallery');
    expect(screen.getByLabelText('Add receipt photo')).toBeTruthy();
  });

  test('Scenario: Remove before saving', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: PHOTO }] });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Choose from gallery');
    await fireEvent.press(screen.getByLabelText('Remove receipt photo'));

    expect(screen.getByLabelText('Add receipt photo')).toBeTruthy();
    await saveNewExpense();
    expect(await screen.findByText('Split done!')).toBeTruthy();
    expect(receiptService.attachReceipt).not.toHaveBeenCalled();
  });

  test('Take photo with the camera', async () => {
    ImagePicker.launchCameraAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: PHOTO }] });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Take photo');
    expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith({ mediaTypes: ['images'], quality: 0.5 });
    expect(screen.getByLabelText('Receipt preview')).toBeTruthy();
  });

  test('Scenario: Camera permission denied', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValueOnce({ granted: false });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Take photo');

    const last = alertSpy.mock.calls[alertSpy.mock.calls.length - 1];
    expect(last[1]).toBe(CAMERA_DENIED);
    expect(CAMERA_DENIED).toBe('Allow camera access in the settings to take a photo.');
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Add receipt photo')).toBeTruthy();
  });
});

describe('Requirement: Store the receipt photo', () => {
  test('Scenario: Save with photo', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: PHOTO }] });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Choose from gallery');
    await saveNewExpense();

    expect(await screen.findByText('Split done!')).toBeTruthy();
    expect(receiptService.attachReceipt).toHaveBeenCalledWith('mallorca-trip', 'expense-1', PHOTO);
    await fireEvent.press(screen.getByLabelText('Done'));
    await fireEvent.press(await screen.findByLabelText('Pizza night'));
    expect(await screen.findByText('RECEIPT')).toBeTruthy();
    expect(receiptService.receiptUrl).toHaveBeenCalledWith('mallorca-trip/expense-1.jpg');
  });

  test('Scenario: Upload fails', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: PHOTO }] });
    receiptService.__failNext();
    const alertSpy = jest.spyOn(Alert, 'alert');
    await startPizza();
    await choose(alertSpy, 'Add receipt photo', 'Choose from gallery');
    await saveNewExpense();

    expect(await screen.findByText('Split done!')).toBeTruthy();
    const last = alertSpy.mock.calls[alertSpy.mock.calls.length - 1];
    expect(last[1]).toBe('The receipt photo could not be uploaded.');
    await fireEvent.press(screen.getByLabelText('Done'));
    expect(await screen.findByLabelText('Pizza night')).toBeTruthy();
  });
});

describe('Requirement: View the receipt photo', () => {
  test('Scenario: Another member views the photo', async () => {
    dinnerHasReceipt();
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));

    expect(await screen.findByText('RECEIPT')).toBeTruthy();
    await act(async () => {}); // signierten Link laden
    await fireEvent.press(screen.getByLabelText('Open receipt photo'));
    const photo = await screen.findByLabelText('Receipt photo');
    expect(photo.props.source).toEqual({ uri: `https://storage.test/${SAVED_PATH}?token=t` });
    await fireEvent.press(screen.getByLabelText('Close'));
    expect(screen.queryByLabelText('Receipt photo')).toBeNull();
  });

  test('Scenario: Expense without photo', async () => {
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await screen.findByText('SPLIT');
    expect(screen.queryByText('RECEIPT')).toBeNull();
    expect(receiptService.receiptUrl).not.toHaveBeenCalled();
  });
});

describe('Requirement: Change or delete the receipt photo', () => {
  async function editDinner() {
    dinnerHasReceipt();
    await openMallorca();
    await fireEvent.press(screen.getByLabelText('Dinner at Can Paco'));
    await fireEvent.press(await screen.findByLabelText('Edit expense'));
    await screen.findByText('Edit expense');
    await act(async () => {}); // Vorschau des gespeicherten Fotos laden
  }

  async function saveEdit() {
    await fireEvent.press(screen.getByText('Next: split €96.00'));
    await screen.findByText('Split it');
    await fireEvent.press(screen.getByText('Save expense'));
    await screen.findByText('SPLIT');
  }

  test('Scenario: Replace the photo', async () => {
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: NEW_PHOTO }],
    });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await editDinner();
    expect(screen.getByLabelText('Receipt preview').props.source.uri).toContain(SAVED_PATH);

    await choose(alertSpy, 'Replace receipt photo', 'Choose from gallery');
    expect(screen.getByLabelText('Receipt preview').props.source).toEqual({ uri: NEW_PHOTO });
    await saveEdit();

    expect(receiptService.attachReceipt).toHaveBeenCalledWith(
      'mallorca-trip',
      expect.any(String),
      NEW_PHOTO,
    );
    expect(screen.getByText('RECEIPT')).toBeTruthy();
  });

  test('Replacing under the same path shows the new photo right away', async () => {
    // In Supabase bleibt der Pfad beim Ersetzen gleich (upsert).
    receiptService.attachReceipt.mockResolvedValueOnce(SAVED_PATH);
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: NEW_PHOTO }],
    });
    const alertSpy = jest.spyOn(Alert, 'alert');
    await editDinner();
    await choose(alertSpy, 'Replace receipt photo', 'Choose from gallery');
    const callsBefore = receiptService.receiptUrl.mock.calls.length;
    await saveEdit();
    await act(async () => {});

    const newCalls = receiptService.receiptUrl.mock.calls.slice(callsBefore);
    expect(newCalls).toContainEqual([SAVED_PATH]);
  });

  test('Remove the saved photo while editing', async () => {
    await editDinner();
    await fireEvent.press(screen.getByLabelText('Remove receipt photo'));
    expect(screen.getByLabelText('Add receipt photo')).toBeTruthy();
    await saveEdit();

    expect(receiptService.detachReceipt).toHaveBeenCalledWith(expect.any(String), SAVED_PATH);
    expect(screen.queryByText('RECEIPT')).toBeNull();
  });

  test('Editing without touching the photo keeps it', async () => {
    await editDinner();
    await saveEdit();
    expect(receiptService.attachReceipt).not.toHaveBeenCalled();
    expect(receiptService.detachReceipt).not.toHaveBeenCalled();
    expect(screen.getByText('RECEIPT')).toBeTruthy();
  });

  test('Scenario: Delete the expense', async () => {
    dinnerHasReceipt();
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
    expect(receiptService.removeReceiptFile).toHaveBeenCalledWith(SAVED_PATH);
  });
});
