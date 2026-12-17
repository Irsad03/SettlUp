// Test-Setup: Safe-Area-Mock, Service-Mocks, Image Picker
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

jest.mock('expo-camera', () => {
  const { View } = require('react-native');
  return {
    CameraView: (props) => require('react').createElement(View, { ...props, testID: 'camera' }),
    useCameraPermissions: () => [{ granted: true, canAskAgain: true }, jest.fn()],
  };
});

beforeEach(() => {
  require('./services/authService').__reset();
  require('./services/groupService').__reset();
  require('./services/expenseService').__reset();
  require('./services/inviteService').__reset();
  require('./services/settlementService').__reset();
  require('./services/receiptService').__reset();
  Object.values(require('expo-image-picker')).forEach((fn) => fn.mockClear());
});
