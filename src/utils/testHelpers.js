// src/utils/testHelpers.js
export const createTestClient = () => {
  // Mock test client
  return {};
};

export const generateTestUUID = () => {
  return 'test-uuid-' + Math.random().toString(36).substr(2, 9);
};