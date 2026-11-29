/**
 * jest.setup.js
 * Test-Setup: Safe-Area-Maße simulieren, damit Screens ohne Gerät rendern.
 */
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);
