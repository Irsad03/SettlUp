/**
 * jest.setup.js
 * Test-Setup: Safe-Area-Maße simulieren, damit Screens ohne Gerät rendern.
 * add-auth/add-groups: Supabase-Services durch Mocks ersetzen (services/__mocks__), damit
 * Tests ohne Internet laufen; vor jedem Test ist wieder Emanuel mit den Figma-Gruppen angemeldet.
 */
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('./services/authService');
jest.mock('./services/groupService');

beforeEach(() => {
  require('./services/authService').__reset();
  require('./services/groupService').__reset();
});
