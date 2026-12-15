/**
 * jest.setup.js
 * Test-Setup: Safe-Area-Maße simulieren, damit Screens ohne Gerät rendern.
 * add-auth/add-groups: Supabase-Services durch Mocks ersetzen (services/__mocks__), damit
 * Tests ohne Internet laufen; vor jedem Test ist wieder Emanuel mit den Figma-Gruppen angemeldet.
 * add-expense-storage: auch die Ausgaben kommen aus einem Mock (Figma 06).
 * add-group-invites: Join-Codes aus einem Mock (Mallorca Trip = 7K4P2MXQ).
 * add-balances-screen: Ausgleichszahlungen aus einem Mock (Mallorca Trip ergibt Figma 08).
 * add-receipt-photos: Belegfotos über einen Mock; expo-image-picker liefert ohne Gerät nichts,
 * die Tests legen fest, was Kamera und Galerie zurückgeben.
 */
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('./services/authService');
jest.mock('./services/groupService');
jest.mock('./services/expenseService');
jest.mock('./services/inviteService');
jest.mock('./services/settlementService');
jest.mock('./services/receiptService');
jest.mock('expo-image-picker', () => ({
  launchCameraAsync: jest.fn(async () => ({ canceled: true, assets: null })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true, assets: null })),
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
}));

beforeEach(() => {
  require('./services/authService').__reset();
  require('./services/groupService').__reset();
  require('./services/expenseService').__reset();
  require('./services/inviteService').__reset();
  require('./services/settlementService').__reset();
  require('./services/receiptService').__reset();
  Object.values(require('expo-image-picker')).forEach((fn) => fn.mockClear());
});
